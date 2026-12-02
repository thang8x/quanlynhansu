using System.IO.Compression;
using System.Text;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using Microsoft.Extensions.Options;

public static class AttendancePreviewChecks
{
 public static async Task Run()
 {
  int passed=0;void Check(bool ok,string label){if(!ok)throw new Exception(label);passed++;Console.WriteLine("PASS "+label);}
  var profile=new ExcelImportProfile {UnknownEventCode="",Id="sample",SheetName="Logs",UserIdColumn="User",TimestampColumn="Time",DeviceColumn="Device",EventColumn="Event",TimeZoneId="Asia/Ho_Chi_Minh",DateFormats=["dd/MM/yyyy HH:mm:ss"],EventCodes=new(){["I"]="I",["O"]="O"}};
  var normalizer=new AttendanceNormalizer();AttendanceNormalizer.ValidateProfile(profile);
  var raw=new RawAttendanceEvent(2,"000001","02/11/2026 08:00:00",false,"1","I");
  var first=normalizer.Normalize(raw,profile,null);
  Check(first.Data?.DeviceUserId=="000001" && first.Data.Timestamp==new DateTime(2026,11,2,8,0,0) && first.Data.Timestamp.Kind==DateTimeKind.Unspecified,"preserve leading zeros and local clock");
  Check(normalizer.Normalize(raw with {RowNumber=500},profile,1).Data?.DeduplicationKey==first.Data!.DeduplicationKey,"dedup independent of method/file/row number");
  Check(normalizer.Normalize(raw with {Device="2"},profile,null).Data?.DeduplicationKey!=first.Data!.DeduplicationKey,"same user on another device is different event");
  Check(normalizer.Normalize(raw with {NumericUserId=true},profile,null).ErrorCode==AttendanceSyncConstants.UserIdInvalid,"reject numeric Excel IDs with uncertain leading zeros");
  Check(normalizer.Normalize(raw with {Timestamp="invalid"},profile,null).ErrorCode==AttendanceSyncConstants.DateInvalid,"invalid timestamp");
  Check(normalizer.Normalize(raw,profile,2).ErrorCode==AttendanceSyncConstants.DeviceAmbiguous,"conflicting device rejected");
  Check(normalizer.Normalize(raw with {Event="?"},profile,null).ErrorCode==AttendanceSyncConstants.RowInvalid,"do not invent IN/OUT");
  var oa=new DateTime(2026,11,2,8,0,0).ToOADate().ToString("R",System.Globalization.CultureInfo.InvariantCulture);
  Check(normalizer.Normalize(raw with {Timestamp=oa,NumericTimestamp=true},profile,null).Data?.Timestamp==first.Data!.Timestamp,"Excel numeric timestamp");
  profile.UnknownEventCode="U";Check(normalizer.Normalize(raw with {Event="?"},profile,null).Data?.EventCode=="U","unknown event code U confirmed");
  Check(AttendanceMappingResolver.UniqueEmployee(new[]{new AttendanceMappingRow{MaNhanVien="000001"},new AttendanceMappingRow{MaNhanVien="000002"}})==null,"ambiguous employee mapping stays unmapped");
  Check(AttendanceMappingResolver.UniqueEmployee(Array.Empty<AttendanceMappingRow>())==null,"missing mapping stays unmapped");
  Check(AttendanceMappingResolver.UniqueEmployee(new[]{new AttendanceMappingRow{MaNhanVien="000001"}})=="000001","unique mapping");
  Check(AttendancePeriodPolicy.Signal(new[]{new AttendancePeriodRow{TrangThai="O"}})==AttendanceSyncConstants.Recalculate,"open period emits recalculation signal");
  Check(AttendancePeriodPolicy.Signal(new[]{new AttendancePeriodRow{TrangThai="O"},new AttendancePeriodRow{TrangThai="L"}})==AttendanceSyncConstants.LateData,"any locked candidate period suppresses recalculation");
  Check(AttendancePeriodPolicy.Signal(new[]{new AttendancePeriodRow{TrangThai="C"}})==AttendanceSyncConstants.LateData,"closed period accepts late log without recalculation");
  Check(AttendancePeriodPolicy.Signal(Array.Empty<AttendancePeriodRow>())==AttendanceSyncConstants.PeriodReview,"missing period requires review");
  var partitionBounds=new[]{new AttendancePartitionBoundary{BoundaryValue=new(2026,11,1),RangeRight=true},new AttendancePartitionBoundary{BoundaryValue=new(2026,12,1),RangeRight=true}};
  Check(AttendancePartitionPolicy.Contains(new(2026,11,1),partitionBounds) && !AttendancePartitionPolicy.Contains(new(2026,12,1),partitionBounds),"partition range-right bounds");
  Check(!AttendancePartitionPolicy.Contains(new(2026,10,31),partitionBounds),"out-of-range log is rejected without splitting partition");
  Check(!AttendancePartitionPolicy.Contains(new(2026,11,1),new[]{new AttendancePartitionBoundary()}),"unbounded partition not silently used");
  var parser=new ExcelAttendanceParser();
  MemoryStream File(string sheet="Logs",string user="000001",bool formula=false)
  {
   var memory=new MemoryStream();using(var zip=new ZipArchive(memory,ZipArchiveMode.Create,true)) {
    void Add(string name,string xml){using var writer=new StreamWriter(zip.CreateEntry(name).Open(),Encoding.UTF8);writer.Write(xml);}
    Add("[Content_Types].xml","<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\" /></Types>");
    Add("xl/workbook.xml",$"<workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets><sheet name=\"{sheet}\" sheetId=\"1\" r:id=\"rId1\" /></sheets></workbook>");
    Add("xl/_rels/workbook.xml.rels","<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Target=\"worksheets/sheet1.xml\" /></Relationships>");
    string Cell(string col,int row,string value)=>$"<c r=\"{col}{row}\" t=\"inlineStr\"><is><t>{value}</t></is></c>";
    Add("xl/worksheets/sheet1.xml","<worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData><row r=\"1\">"+Cell("A",1,"User")+Cell("B",1,"Time")+Cell("C",1,"Device")+Cell("D",1,"Event")+"</row><row r=\"2\">"+(formula?"<c r=\"A2\"><f>1+1</f><v>2</v></c>":Cell("A",2,user))+Cell("B",2,"02/11/2026 08:00:00")+Cell("C",2,"1")+Cell("D",2,"I")+"</row></sheetData></worksheet>");
   }memory.Position=0;return memory;
  }
  using(var file=File()){var rows=parser.Parse(file,profile,CancellationToken.None);Check(rows.Count==1 && rows[0].UserId=="000001","profile-driven XLSX parsing");}
  using(var file=File("Other")){try{parser.Parse(file,profile,CancellationToken.None);throw new Exception("missing sheet accepted");}catch(BusinessException ex){Check(ex.Message==AttendanceSyncConstants.SheetNotFound,"missing sheet error");}}
  using(var file=File(formula:true)){var rows=parser.Parse(file,profile,CancellationToken.None);Check(normalizer.Normalize(rows[0],profile,null).Data==null,"Excel formula is never executed or accepted");}
  var service=new AttendancePreviewService(Options.Create(new AttendanceImportOptions {Profiles=[profile]}),parser,normalizer);
  using(var file=File()){var preview=await service.PreviewAsync(file,"logs.xlsx","sample",null,CancellationToken.None);Check(preview.TongBanGhi==1 && preview.SoDongHopLe==1 && preview.SoDongLoi==0 && preview.FileHashSHA256.Length==64,"preview counts and SHA256");}
  using(var fake=new MemoryStream(Encoding.UTF8.GetBytes("not xlsx"))){try{await service.PreviewAsync(fake,"logs.xlsx","sample",null,CancellationToken.None);throw new Exception("fake accepted");}catch(BusinessException ex){Check(ex.Message==AttendanceSyncConstants.FileInvalid,"fake XLSX rejected");}}
  Console.WriteLine($"ALL {passed} ATTENDANCE PREVIEW CHECKS PASSED");
 }
}
