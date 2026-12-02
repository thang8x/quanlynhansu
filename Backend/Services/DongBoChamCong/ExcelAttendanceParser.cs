using System.IO.Compression;
using System.Xml;
using System.Xml.Linq;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed class ExcelAttendanceParser
{
    private static readonly XNamespace S="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static readonly XNamespace R="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private static XDocument Read(ZipArchive zip,string path)
    {
        var entry=zip.GetEntry(path) ?? throw new BusinessException(C.FileInvalid);
        if(entry.Length>C.MaxXmlBytes)throw new BusinessException(C.FileInvalid);
        using var stream=entry.Open();
        using var xml=XmlReader.Create(stream,new XmlReaderSettings { DtdProcessing=DtdProcessing.Prohibit,XmlResolver=null,MaxCharactersInDocument=C.MaxXmlBytes });
        return XDocument.Load(xml);
    }
    private static string Column(string reference) => new(reference.TakeWhile(char.IsAsciiLetter).Select(char.ToUpperInvariant).ToArray());
    public List<RawAttendanceEvent> Parse(Stream file,ExcelImportProfile profile,CancellationToken cancellationToken)
    {
        AttendanceNormalizer.ValidateProfile(profile);
        try
        {
            using var zip=new ZipArchive(file,ZipArchiveMode.Read,true);
            if(zip.Entries.Count>C.MaxEntries || zip.Entries.Select(e=>e.FullName).Distinct(StringComparer.OrdinalIgnoreCase).Count()!=zip.Entries.Count
                || zip.Entries.Sum(e=>e.Length)>C.MaxExpandedBytes || zip.Entries.Any(e=>e.FullName.EndsWith("vbaProject.bin",StringComparison.OrdinalIgnoreCase)))throw new BusinessException(C.FileInvalid);
            var types=Read(zip,"[Content_Types].xml");
            if(!types.Descendants().Any(e=>(string?)e.Attribute("PartName")=="/xl/workbook.xml"
                && (string?)e.Attribute("ContentType")=="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml")
                || types.Descendants().Any(e=>((string?)e.Attribute("ContentType"))?.Contains("macroEnabled",StringComparison.OrdinalIgnoreCase)==true))throw new BusinessException(C.FileInvalid);
            var workbook=Read(zip,"xl/workbook.xml");
            var sheets=workbook.Descendants(S+"sheet").ToList();
            if(sheets.Count>C.MaxSheets)throw new BusinessException(C.FileInvalid);
            var sheet=sheets.SingleOrDefault(s=>string.Equals((string?)s.Attribute("name"),profile.SheetName,StringComparison.Ordinal));
            if(sheet==null)throw new BusinessException(C.SheetNotFound);
            var date1904=(string?)workbook.Root?.Element(S+"workbookPr")?.Attribute("date1904") is "1" or "true";
            var relations=Read(zip,"xl/_rels/workbook.xml.rels");
            var relation=relations.Root?.Elements().SingleOrDefault(r=>(string?)r.Attribute("Id")== (string?)sheet.Attribute(R+"id"));
            var target=(string?)relation?.Attribute("Target");
            if(target==null || (string?)relation?.Attribute("TargetMode")=="External")throw new BusinessException(C.FileInvalid);
            var baseUri=new Uri("https://xlsx.invalid/xl/workbook.xml");var resolved=new Uri(baseUri,target);
            if(resolved.Host!=baseUri.Host || !resolved.AbsolutePath.StartsWith("/xl/",StringComparison.Ordinal))throw new BusinessException(C.FileInvalid);
            var shared=zip.GetEntry("xl/sharedStrings.xml")==null?new List<string>():Read(zip,"xl/sharedStrings.xml").Descendants(S+"si").Select(si=>string.Concat(si.Descendants(S+"t").Select(t=>t.Value))).ToList();
            string Value(XElement cell)
            {
                var type=(string?)cell.Attribute("t");var text=cell.Element(S+"v")?.Value ?? "";
                if(type=="inlineStr")return string.Concat(cell.Descendants(S+"t").Select(t=>t.Value));
                if(type=="s")return int.TryParse(text,out var index) && index>=0 && index<shared.Count?shared[index]:throw new BusinessException(C.FileInvalid);
                return text;
            }
            var rows=Read(zip,resolved.AbsolutePath.TrimStart('/')).Descendants(S+"sheetData").Elements(S+"row").ToList();
            if(rows.Count>C.MaxRows+profile.HeaderRow)throw new BusinessException(C.FileInvalid);
            var header=rows.SingleOrDefault(r=>(int?)r.Attribute("r")==profile.HeaderRow) ?? throw new BusinessException(C.ColumnMissing);
            var headers=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
            foreach(var cell in header.Elements(S+"c"))
            {
                if(cell.Element(S+"f")!=null)throw new BusinessException(C.ColumnMissing);
                var name=Value(cell).Trim();if(name.Length==0)continue;
                if(!headers.TryAdd(name,Column((string?)cell.Attribute("r") ?? "")))throw new BusinessException(C.ColumnMissing);
            }
            foreach(var name in new[]{profile.UserIdColumn,profile.TimestampColumn,profile.DeviceColumn,profile.EventColumn}.Where(n=>!string.IsNullOrWhiteSpace(n)))
                if(!headers.ContainsKey(name!))throw new BusinessException(C.ColumnMissing);
            var result=new List<RawAttendanceEvent>();
            foreach(var row in rows)
            {
                cancellationToken.ThrowIfCancellationRequested();
                var number=(int?)row.Attribute("r") ?? throw new BusinessException(C.FileInvalid);
                if(number<=profile.HeaderRow)continue;
                if(row.Elements(S+"c").Count()>C.MaxCellsPerRow)throw new BusinessException(C.FileInvalid);
                var cells=row.Elements(S+"c").ToDictionary(c=>Column((string?)c.Attribute("r") ?? ""));
                XElement? Cell(string? name)=>name!=null && headers.TryGetValue(name,out var col) && cells.TryGetValue(col,out var cell)?cell:null;
                string Text(string? name)=>Cell(name) is {} cell?Value(cell):"";
                if(cells.Values.All(c=>string.IsNullOrWhiteSpace(Value(c))))continue;
                var relevant=new[]{profile.UserIdColumn,profile.TimestampColumn,profile.DeviceColumn,profile.EventColumn}.Select(Cell).Where(c=>c!=null).ToList();
                if(relevant.Any(c=>c!.Element(S+"f")!=null || (string?)c.Attribute("t")=="e"))
                { result.Add(new(number,Text(profile.UserIdColumn),Text(profile.TimestampColumn),false,Text(profile.DeviceColumn),Text(profile.EventColumn),ValidationError:C.RowInvalid));continue; }
                bool Numeric(string name)=>Cell(name) is {} c && (c.Attribute("t")==null || (string?)c.Attribute("t")=="n");
                result.Add(new(number,Text(profile.UserIdColumn),Text(profile.TimestampColumn),Numeric(profile.TimestampColumn),Text(profile.DeviceColumn),Text(profile.EventColumn),Numeric(profile.UserIdColumn),date1904));
                if(result.Count>C.MaxRows)throw new BusinessException(C.FileInvalid);
            }
            return result;
        }
        catch(Exception ex) when(ex is InvalidDataException or XmlException or ArgumentException or InvalidOperationException or OverflowException)
        { throw new BusinessException(C.FileInvalid); }
    }
}
