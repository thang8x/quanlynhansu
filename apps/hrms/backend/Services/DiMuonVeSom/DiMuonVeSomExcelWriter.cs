using System.Globalization;
using System.IO.Compression;
using System.Xml;
using System.Xml.Linq;
using HrmsApi.Constants;
using HrmsApi.Dto.DiMuonVeSom;

namespace HrmsApi.Services.DiMuonVeSom;

public static class DiMuonVeSomExcelWriter
{
    private static readonly XNamespace S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static readonly XNamespace R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private const string Sheet = "Đi muộn về sớm";
    private static readonly string[] Headers = ["STT", "Tháng", "Năm", "Mã nhân viên", "Họ và tên", "Ngày sinh", "Giới tính",
        "Mã bộ phận", "Bộ phận", "Mã ca", "Tên ca", "Bắt đầu ca", "Kết thúc ca", "Ca đêm", "Ngày chấm công",
        "Giờ vào", "Giờ ra", "Đi trễ (phút)", "Về sớm (phút)", "Tình trạng"];
    private static readonly double[] Widths = [6, 7, 9, 14, 28, 14, 11, 11, 24, 10, 26, 13, 13, 9, 16, 13, 13, 13, 13, 14];
    private static readonly string[] Columns = Enumerable.Range(0, Headers.Length).Select(i => ((char)('A' + i)).ToString()).ToArray();

    public static byte[] Create(DiMuonVeSomFilter filter, IReadOnlyList<DiMuonVeSomDto> rows, DateTime preparedAt, CancellationToken cancellationToken = default)
    {
        if (rows.Count > 1_048_570) throw new InvalidOperationException("Excel row limit exceeded.");
        XElement Title(int index, string text, int style, int height) => new(S + "row",
            new XAttribute("r", index), new XAttribute("ht", height), new XAttribute("customHeight", 1), Cell(index, 1, text, style));
        IEnumerable<XElement> DataRows()
        {
            yield return Title(1, DiMuonVeSomReportText.Title, 1, 30);
            yield return Title(2, DiMuonVeSomReportText.Filters(filter), 2, 25);
            yield return Title(3, DiMuonVeSomReportText.Summary(rows) + $"  |  Lập lúc: {preparedAt:dd/MM/yyyy HH:mm}", 2, 25);
            yield return new XElement(S + "row", new XAttribute("r", 5), new XAttribute("ht", 36), new XAttribute("customHeight", 1),
                Headers.Select((text, i) => Cell(5, i + 1, text, 3)));
            for (int i = 0; i < rows.Count; i++)
            {
                cancellationToken.ThrowIfCancellationRequested();
                var r = rows[i];
                object?[] values = [i + 1, r.Thang, r.Nam, r.MaNhanVien, r.HoVaTen, r.NgaySinh, r.GioiTinh,
                    r.MaBoPhan, r.TenBoPhan, r.MaCa, r.TenCa, Clock(r.GioBatDau), Clock(r.GioKetThuc), r.TinhCaDem,
                    r.NgayChamCong, r.GioVao, r.GioRa, r.DiTre, r.VeSom, r.TinhTrang];
                int lines = 0;
                for (int col = 0; col < values.Length; col++)
                {
                    lines = Math.Max(lines, (int)Math.Ceiling((values[col] is string text ? text.Length : 0) / Widths[col]));
                }
                var row = new XElement(S + "row", new XAttribute("r", i + 6), new XAttribute("ht", Math.Max(30, lines * 14 + 8)), new XAttribute("customHeight", 1));
                for (int j = 0; j < values.Length; j++) row.Add(Cell(i + 6, j + 1, values[j], 4));
                yield return row;
            }
            if (rows.Count == 0) yield return Title(6, "Không có dữ liệu phù hợp bộ lọc.", 2, 30);
        }
        int last = Math.Max(6, rows.Count + 5);
        // Serialize one row at a time directly to the ZIP entry, without a workbook-sized XML tree.
        var worksheet = new XStreamingElement(S + "worksheet",
            new XElement(S + "sheetPr", new XElement(S + "pageSetUpPr", new XAttribute("fitToPage", 1))),
            new XElement(S + "dimension", new XAttribute("ref", $"A1:T{last}")),
            new XElement(S + "sheetViews", new XElement(S + "sheetView", new XAttribute("workbookViewId", 0), new XAttribute("showGridLines", 0),
                new XElement(S + "pane", new XAttribute("xSplit", 5), new XAttribute("ySplit", 5), new XAttribute("topLeftCell", "F6"),
                    new XAttribute("activePane", "bottomRight"), new XAttribute("state", "frozen")),
                new XElement(S + "selection", new XAttribute("pane", "bottomRight"), new XAttribute("activeCell", "F6"), new XAttribute("sqref", "F6")))),
            new XElement(S + "sheetFormatPr", new XAttribute("defaultRowHeight", 30)),
            new XElement(S + "cols", Widths.Select((width, i) => new XElement(S + "col", new XAttribute("min", i + 1),
                new XAttribute("max", i + 1), new XAttribute("width", width), new XAttribute("customWidth", 1)))),
            new XStreamingElement(S + "sheetData", DataRows()), new XElement(S + "autoFilter", new XAttribute("ref", $"A5:T{Math.Max(5, rows.Count + 5)}")),
            new XElement(S + "mergeCells", new XAttribute("count", rows.Count == 0 ? 4 : 3),
                Enumerable.Range(1, 3).Select(i => new XElement(S + "mergeCell", new XAttribute("ref", $"A{i}:T{i}"))),
                rows.Count == 0 ? new XElement(S + "mergeCell", new XAttribute("ref", "A6:T6")) : null),
            new XElement(S + "printOptions", new XAttribute("horizontalCentered", 1)),
            new XElement(S + "pageMargins", new XAttribute("left", .25), new XAttribute("right", .25), new XAttribute("top", .4),
                new XAttribute("bottom", .4), new XAttribute("header", .15), new XAttribute("footer", .15)),
            new XElement(S + "pageSetup", new XAttribute("paperSize", 8), new XAttribute("orientation", "landscape"),
                new XAttribute("fitToWidth", 1), new XAttribute("fitToHeight", 0)),
            new XElement(S + "headerFooter", new XElement(S + "oddFooter", "&L VwDiMuonVeSom &R Trang &P / &N")));
        using var buffer = new MemoryStream();
        using (var zip = new ZipArchive(buffer, ZipArchiveMode.Create, true))
        {
            XNamespace content = "http://schemas.openxmlformats.org/package/2006/content-types";
            Write(zip, "[Content_Types].xml", new XDocument(new XElement(content + "Types",
                new XElement(content + "Default", new XAttribute("Extension", "rels"), new XAttribute("ContentType", "application/vnd.openxmlformats-package.relationships+xml")),
                new XElement(content + "Default", new XAttribute("Extension", "xml"), new XAttribute("ContentType", "application/xml")),
                new[] { ("/xl/workbook.xml", "sheet.main"), ("/xl/styles.xml", "styles"), ("/xl/worksheets/sheet1.xml", "worksheet") }
                    .Select(p => new XElement(content + "Override", new XAttribute("PartName", p.Item1),
                        new XAttribute("ContentType", $"application/vnd.openxmlformats-officedocument.spreadsheetml.{p.Item2}+xml"))))));
            Write(zip, "_rels/.rels", Relationships(("rId1", "officeDocument", "xl/workbook.xml")));
            Write(zip, "xl/_rels/workbook.xml.rels", Relationships(("rId1", "worksheet", "worksheets/sheet1.xml"), ("rId2", "styles", "styles.xml")));
            Write(zip, "xl/workbook.xml", new XDocument(new XElement(S + "workbook", new XAttribute(XNamespace.Xmlns + "r", R),
                new XElement(S + "sheets", new XElement(S + "sheet", new XAttribute("name", Sheet), new XAttribute("sheetId", 1), new XAttribute(R + "id", "rId1"))),
                new XElement(S + "definedNames",
                    new XElement(S + "definedName", new XAttribute("name", "_xlnm.Print_Titles"), new XAttribute("localSheetId", 0), $"'{Sheet}'!$5:$5"),
                    new XElement(S + "definedName", new XAttribute("name", "_xlnm.Print_Area"), new XAttribute("localSheetId", 0), $"'{Sheet}'!$A$1:$T${last}")))));
            Write(zip, "xl/styles.xml", Styles());
            Write(zip, "xl/worksheets/sheet1.xml", worksheet);
        }
        return buffer.ToArray();
    }

    private static object? Clock(string? text) => TimeSpan.TryParseExact(text, ReportConstants.ExcelClockFormat, CultureInfo.InvariantCulture, out var clock) ? clock : text;
    private static XElement Cell(int row, int col, object? value, int style)
    {
        if (value is DateTime date && date.Year >= 1900) { value = date.ToOADate(); style = 5; }
        else if (value is DateTime earlyDate) value = DiMuonVeSomReportText.Date(earlyDate);
        else if (value is TimeSpan time) { value = time.TotalDays; style = 6; }
        var cell = new XElement(S + "c", new XAttribute("r", $"{Columns[col - 1]}{row}"), new XAttribute("s", style));
        if (value == null) return cell;
        if (value is bool flag) { cell.Add(new XAttribute("t", "b"), new XElement(S + "v", flag ? 1 : 0)); return cell; }
        if (value is int or long or double or decimal)
        { cell.Add(new XElement(S + "v", Convert.ToString(value, CultureInfo.InvariantCulture))); return cell; }
        cell.Add(new XAttribute("t", "inlineStr"), new XElement(S + "is", new XElement(S + "t", new XAttribute(XNamespace.Xml + "space", "preserve"),
            XmlText(value.ToString()!))));
        return cell;
    }
    private static string XmlText(string text)
    {
        foreach (char character in text)
        {
            if (!XmlConvert.IsXmlChar(character))
            {
                return new string(text.Where(XmlConvert.IsXmlChar).ToArray());
            }
        }
        return text;
    }
    private static XDocument Relationships(params (string Id, string Type, string Target)[] rows)
    {
        XNamespace ns = "http://schemas.openxmlformats.org/package/2006/relationships";
        return new(new XElement(ns + "Relationships", rows.Select(r => new XElement(ns + "Relationship", new XAttribute("Id", r.Id),
            new XAttribute("Type", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/" + r.Type), new XAttribute("Target", r.Target)))));
    }
    private static void Write(ZipArchive zip, string name, XDocument document)
    { using var stream = zip.CreateEntry(name, CompressionLevel.Fastest).Open(); document.Save(stream); }
    private static void Write(ZipArchive zip, string name, XStreamingElement document)
    { using var stream = zip.CreateEntry(name, CompressionLevel.Fastest).Open(); document.Save(stream); }
    private static XDocument Styles()
    {
        XElement Font(int size, bool bold = false, string? color = null) => new(S + "font", bold ? new XElement(S + "b") : null,
            new XElement(S + "sz", new XAttribute("val", size)), new XElement(S + "name", new XAttribute("val", "Calibri")),
            color == null ? null : new XElement(S + "color", new XAttribute("rgb", color)));
        XElement Xf(int font = 0, int fill = 0, int border = 1, int numFmt = 0, string align = "left") => new(S + "xf",
            new XAttribute("fontId", font), new XAttribute("fillId", fill), new XAttribute("borderId", border), new XAttribute("numFmtId", numFmt),
            new XAttribute("xfId", 0), new XAttribute("applyFont", 1), new XAttribute("applyFill", 1), new XAttribute("applyBorder", 1),
            new XAttribute("applyNumberFormat", 1), new XAttribute("applyAlignment", 1),
            new XElement(S + "alignment", new XAttribute("horizontal", align), new XAttribute("vertical", "center"), new XAttribute("wrapText", 1)));
        return new(new XElement(S + "styleSheet",
            new XElement(S + "numFmts", new XAttribute("count", 2),
                new XElement(S + "numFmt", new XAttribute("numFmtId", 164), new XAttribute("formatCode", "dd/mm/yyyy")),
                new XElement(S + "numFmt", new XAttribute("numFmtId", 165), new XAttribute("formatCode", "hh:mm:ss"))),
            new XElement(S + "fonts", new XAttribute("count", 4), Font(10), Font(16, true, "FF0F766E"), Font(10, false, "FF475569"), Font(10, true, "FFFFFFFF")),
            new XElement(S + "fills", new XAttribute("count", 3),
                new XElement(S + "fill", new XElement(S + "patternFill", new XAttribute("patternType", "none"))),
                new XElement(S + "fill", new XElement(S + "patternFill", new XAttribute("patternType", "gray125"))),
                new XElement(S + "fill", new XElement(S + "patternFill", new XAttribute("patternType", "solid"), new XElement(S + "fgColor", new XAttribute("rgb", "FF0F766E")), new XElement(S + "bgColor", new XAttribute("indexed", 64))))),
            new XElement(S + "borders", new XAttribute("count", 2), new XElement(S + "border"),
                new XElement(S + "border", new[] { "left", "right", "top", "bottom" }.Select(side => new XElement(S + side,
                    new XAttribute("style", "thin"), new XElement(S + "color", new XAttribute("rgb", "FFD1D5DB")))))),
            new XElement(S + "cellStyleXfs", new XAttribute("count", 1), new XElement(S + "xf", new XAttribute("numFmtId", 0), new XAttribute("fontId", 0), new XAttribute("fillId", 0), new XAttribute("borderId", 0))),
            new XElement(S + "cellXfs", new XAttribute("count", 7), Xf(border: 0), Xf(1, border: 0, align: "center"), Xf(2, border: 0), Xf(3, 2, align: "center"), Xf(), Xf(numFmt: 164), Xf(numFmt: 165)),
            new XElement(S + "cellStyles", new XAttribute("count", 1), new XElement(S + "cellStyle", new XAttribute("name", "Normal"), new XAttribute("xfId", 0), new XAttribute("builtinId", 0)))));
    }
}
