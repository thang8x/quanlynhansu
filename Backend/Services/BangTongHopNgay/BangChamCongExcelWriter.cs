using System.Globalization;
using System.IO.Compression;
using System.Xml;
using System.Xml.Linq;
using HrmsApi.Common;
using HrmsApi.Dto.BangTongHopNgay;
using HrmsApi.Dto.NgayLe;

namespace HrmsApi.Services.BangTongHopNgay;

/// <summary>Writes a standard XLSX package using the framework's ZIP/XML support.</summary>
public static class BangChamCongExcelWriter
{
    private static readonly XNamespace S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    private static readonly XNamespace R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    private static readonly XNamespace P = "http://schemas.openxmlformats.org/package/2006/relationships";
    private const string SheetName = "Bảng chấm công";
    private const int FirstDataRow = 7;

    public static byte[] Create(int month, int year, IReadOnlyCollection<BangTongHopNgayDto> source,
        IReadOnlyCollection<NgayLeDto> holidays, DateTime preparedOn, CancellationToken cancellationToken = default)
    {
        var days = DateTime.DaysInMonth(year, month);
        var lastColumn = days + 12;
        var summaryStart = days + 4;
        var employees = source.GroupBy(r => r.MaNhanVien.Trim(), StringComparer.OrdinalIgnoreCase)
            .OrderBy(g => g.First().MaBoPhan, StringComparer.OrdinalIgnoreCase)
            .ThenBy(g => g.Key, StringComparer.OrdinalIgnoreCase).ToList();
        if (employees.Count > 1_048_550) throw new BusinessException("BANG_CHAM_CONG_TOO_MANY_ROWS");

        var shadedDays = Enumerable.Range(1, days).Where(day =>
        {
            var date = new DateTime(year, month, day);
            return date.DayOfWeek == DayOfWeek.Sunday || holidays.Any(h =>
                h.TrangThai && h.TuNgay.Date <= date && h.DenNgay.Date >= date);
        }).ToHashSet();

        var data = new XElement(S + "sheetData");
        var merges = new List<string>();
        void Merge(int row, int from, int to, int? endRow = null)
        {
            if (from != to || endRow.HasValue)
                merges.Add($"{Column(from)}{row}:{Column(to)}{endRow ?? row}");
        }
        XElement Row(int number, double height)
        {
            var row = new XElement(S + "row", new XAttribute("r", number),
                new XAttribute("ht", height), new XAttribute("customHeight", 1));
            data.Add(row);
            return row;
        }
        void WideText(int rowNumber, string text, int style, int from = 1, int? to = null, double height = 25)
        {
            Row(rowNumber, height).Add(TextCell(rowNumber, from, text, style));
            Merge(rowNumber, from, to ?? lastColumn);
        }

        WideText(1, "Ahoy Hoi An Resort Boutique", 1, height: 28);
        WideText(3, $"BẢNG CHẤM CÔNG THÁNG {month:D2} NĂM {year:D4}", 2, height: 34);
        var topHeader = Row(5, 48);
        var dayHeader = Row(6, 24);
        string[] summaryHeaders = ["AL", "DO", "PH", "CL", "Số ngày nghỉ", "Số ngày nghỉ hưởng lương",
            "Tăng ca ngày thường", "Tăng ca ngày lễ", "Tổng công hưởng lương"];
        for (int col = 1; col <= lastColumn; col++)
        {
            bool dayColumn = col >= 4 && col < summaryStart;
            int style = dayColumn && shadedDays.Contains(col - 3) ? 4 : 3;
            string text = col switch
            {
                1 => "STT", 2 => "Họ và tên", 3 => "Bộ phận", 4 => $"Tháng {month:D2}",
                _ => col >= summaryStart ? summaryHeaders[col - summaryStart] : ""
            };
            topHeader.Add(TextCell(5, col, text, style));
            dayHeader.Add(dayColumn ? NumberCell(6, col, col - 3, style) : TextCell(6, col, "", style));
            if (!dayColumn) Merge(5, col, col, 6);
        }
        Merge(5, 4, days + 3);

        int rowNumber = FirstDataRow;
        foreach (var employee in employees)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var rows = employee.OrderBy(r => r.NgayChamCong).ThenBy(r => r.MaCa).ToList();
            var person = rows.Last();
            var byDate = rows.Where(r => r.NgayChamCong.HasValue
                    && r.NgayChamCong.Value.Year == year && r.NgayChamCong.Value.Month == month)
                .GroupBy(r => r.NgayChamCong!.Value.Day)
                .ToDictionary(g => g.Key, g => string.Join("\n", g.Select(Display)
                    .Where(t => t.Length > 0).Distinct(StringComparer.Ordinal)));
            int lineCount = Math.Max(1, byDate.Values.Select(s => s.Count(c => c == '\n') + 1).DefaultIfEmpty(1).Max());
            var row = Row(rowNumber, Math.Max(30, lineCount * 14 + 8));
            row.Add(NumberCell(rowNumber, 1, rowNumber - FirstDataRow + 1, 5));
            row.Add(TextCell(rowNumber, 2,
                string.Join(" ", new[] { person.Ho, person.TenDem, person.Ten }
                    .Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => s!.Trim())), 7));
            row.Add(TextCell(rowNumber, 3, string.Join(" / ", rows
                .Select(r => string.IsNullOrWhiteSpace(r.TenBoPhan) ? r.MaBoPhan : r.TenBoPhan)
                .Where(s => !string.IsNullOrWhiteSpace(s)).Select(s => s!.Trim()).Distinct()), 7));
            for (int day = 1; day <= days; day++)
                row.Add(TextCell(rowNumber, day + 3, byDate.GetValueOrDefault(day, ""), shadedDays.Contains(day) ? 6 : 5));

            // Paid leave already includes AL and PH. OT is exported separately and is
            // not added again to paid attendance. Preserve the view's decimal units.
            decimal al = rows.Sum(r => r.NgayNghiPhep);
            decimal unpaid = rows.Sum(r => r.NgayNghiKhongHuongLuong);
            decimal ph = rows.Sum(r => r.NghiLe);
            decimal paidLeave = rows.Sum(r => r.NgayNghiHuongLuong);
            decimal[] totals = [al, unpaid, ph, 0, paidLeave + unpaid, paidLeave,
                rows.Sum(r => r.OTNgayThuong), rows.Sum(r => r.OTNgayLe),
                rows.Sum(r => r.SoGioLamViec ?? 0) / 8m + paidLeave];
            for (int i = 0; i < totals.Length; i++)
                row.Add(NumberCell(rowNumber, summaryStart + i, totals[i], 8));
            rowNumber++;
        }

        if (employees.Count == 0)
        {
            WideText(rowNumber, "Không có dữ liệu chấm công trong tháng.", 11, height: 30);
            rowNumber++;
        }
        int dateRow = rowNumber + 2;
        WideText(dateRow, $"Hội An, ngày {preparedOn.Day:D2} tháng {preparedOn.Month:D2} năm {preparedOn.Year:D4}",
            9, lastColumn - 14, lastColumn);
        var signatures = Row(dateRow + 1, 28);
        signatures.Add(TextCell(dateRow + 1, 1, "Giám đốc", 10));
        signatures.Add(TextCell(dateRow + 1, lastColumn - 14, "Người lập bảng", 10));
        Merge(dateRow + 1, 1, 10);
        Merge(dateRow + 1, lastColumn - 14, lastColumn);
        Row(dateRow + 2, 60);
        int noteRow = dateRow + 4;
        string[] notes = ["Chú thích:", "AL: Ngày nghỉ phép năm", "DO: Ngày nghỉ không lương", "PH: Nghỉ lễ",
            "CL: Nghỉ bù (phát triển sau)", "1, 2, …: Các ngày trong tháng. Ô xám: Chủ nhật hoặc ngày nghỉ lễ.",
            "Công hưởng lương = Tổng giờ làm việc / 8 + Ngày nghỉ hưởng lương (đã gồm AL, PH)."];
        foreach (var note in notes) WideText(noteRow++, note, 11, height: 21);

        var columns = new XElement(S + "cols",
            Col(1, 1, 5), Col(2, 2, 27), Col(3, 3, 22), Col(4, days + 3, 5.5),
            Col(summaryStart, summaryStart + 3, 7), Col(summaryStart + 4, lastColumn, 13));
        var worksheet = new XDocument(new XElement(S + "worksheet",
            new XElement(S + "sheetPr", new XElement(S + "pageSetUpPr", new XAttribute("fitToPage", 1))),
            new XElement(S + "dimension", new XAttribute("ref", $"A1:{Column(lastColumn)}{noteRow - 1}")),
            new XElement(S + "sheetViews", new XElement(S + "sheetView", new XAttribute("workbookViewId", 0),
                new XAttribute("showGridLines", 0),
                new XElement(S + "pane", new XAttribute("xSplit", 3), new XAttribute("ySplit", 6),
                    new XAttribute("topLeftCell", "D7"), new XAttribute("activePane", "bottomRight"), new XAttribute("state", "frozen")),
                new XElement(S + "selection", new XAttribute("pane", "bottomRight"),
                    new XAttribute("activeCell", "D7"), new XAttribute("sqref", "D7")))),
            new XElement(S + "sheetFormatPr", new XAttribute("defaultRowHeight", 30)), columns, data,
            new XElement(S + "mergeCells", new XAttribute("count", merges.Count),
                merges.Select(range => new XElement(S + "mergeCell", new XAttribute("ref", range)))),
            new XElement(S + "printOptions", new XAttribute("horizontalCentered", 1)),
            new XElement(S + "pageMargins", new XAttribute("left", 0.25), new XAttribute("right", 0.25),
                new XAttribute("top", 0.35), new XAttribute("bottom", 0.35), new XAttribute("header", 0.15), new XAttribute("footer", 0.15)),
            new XElement(S + "pageSetup", new XAttribute("paperSize", 8), new XAttribute("orientation", "landscape"),
                new XAttribute("fitToWidth", 1), new XAttribute("fitToHeight", 0))));

        using var buffer = new MemoryStream();
        using (var zip = new ZipArchive(buffer, ZipArchiveMode.Create, leaveOpen: true))
        {
            XNamespace content = "http://schemas.openxmlformats.org/package/2006/content-types";
            Write(zip, "[Content_Types].xml", new XDocument(new XElement(content + "Types",
                new XElement(content + "Default", new XAttribute("Extension", "rels"), new XAttribute("ContentType", "application/vnd.openxmlformats-package.relationships+xml")),
                new XElement(content + "Default", new XAttribute("Extension", "xml"), new XAttribute("ContentType", "application/xml")),
                ContentType(content, "/xl/workbook.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"),
                ContentType(content, "/xl/styles.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"),
                ContentType(content, "/xl/worksheets/sheet1.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"))));
            Write(zip, "_rels/.rels", Relationships(("rId1", "officeDocument", "xl/workbook.xml")));
            Write(zip, "xl/_rels/workbook.xml.rels", Relationships(
                ("rId1", "worksheet", "worksheets/sheet1.xml"), ("rId2", "styles", "styles.xml")));
            Write(zip, "xl/workbook.xml", new XDocument(new XElement(S + "workbook", new XAttribute(XNamespace.Xmlns + "r", R),
                new XElement(S + "sheets", new XElement(S + "sheet", new XAttribute("name", SheetName),
                    new XAttribute("sheetId", 1), new XAttribute(R + "id", "rId1"))),
                new XElement(S + "definedNames",
                    new XElement(S + "definedName", new XAttribute("name", "_xlnm.Print_Area"), new XAttribute("localSheetId", 0),
                        $"'{SheetName}'!$A$1:${Column(lastColumn)}${noteRow - 1}"),
                    new XElement(S + "definedName", new XAttribute("name", "_xlnm.Print_Titles"), new XAttribute("localSheetId", 0),
                        $"'{SheetName}'!$5:$6")))));
            Write(zip, "xl/styles.xml", Styles());
            Write(zip, "xl/worksheets/sheet1.xml", worksheet);
        }
        return buffer.ToArray();
    }

    private static string Display(BangTongHopNgayDto row)
    {
        if (!string.IsNullOrWhiteSpace(row.HienThiCa)) return row.HienThiCa.Trim();
        if (!string.IsNullOrWhiteSpace(row.KyHieuCa)) return row.KyHieuCa.Trim();
        return string.Join(" / ", new[] { row.NgayNghiPhep > 0 ? "AL" : "", row.NgayNghiKhongHuongLuong > 0 ? "DO" : "",
            row.NghiLe > 0 ? "PH" : "" }.Where(s => s.Length > 0));
    }

    private static XElement TextCell(int row, int column, string value, int style) =>
        new(S + "c", new XAttribute("r", $"{Column(column)}{row}"), new XAttribute("s", style), new XAttribute("t", "inlineStr"),
            new XElement(S + "is", new XElement(S + "t", new XAttribute(XNamespace.Xml + "space", "preserve"),
                new string(value.Where(XmlConvert.IsXmlChar).ToArray()))));

    private static XElement NumberCell(int row, int column, decimal value, int style) =>
        new(S + "c", new XAttribute("r", $"{Column(column)}{row}"), new XAttribute("s", style),
            new XElement(S + "v", value.ToString(CultureInfo.InvariantCulture)));

    private static XElement Col(int first, int last, double width) => new(S + "col",
        new XAttribute("min", first), new XAttribute("max", last), new XAttribute("width", width), new XAttribute("customWidth", 1));

    private static string Column(int number)
    {
        var result = "";
        while (number > 0) { number--; result = (char)('A' + number % 26) + result; number /= 26; }
        return result;
    }

    private static XElement ContentType(XNamespace ns, string part, string type) => new(ns + "Override",
        new XAttribute("PartName", part), new XAttribute("ContentType", type));

    private static XDocument Relationships(params (string Id, string Type, string Target)[] relationships) =>
        new(new XElement(P + "Relationships", relationships.Select(r => new XElement(P + "Relationship",
            new XAttribute("Id", r.Id), new XAttribute("Type", $"{R}/{r.Type}"), new XAttribute("Target", r.Target)))));

    private static void Write(ZipArchive zip, string name, XDocument document)
    {
        using var stream = zip.CreateEntry(name, CompressionLevel.Fastest).Open();
        document.Save(stream);
    }

    private static XDocument Styles()
    {
        XElement Font(int size, bool bold = false, bool italic = false) => new(S + "font",
            bold ? new XElement(S + "b") : null, italic ? new XElement(S + "i") : null,
            new XElement(S + "sz", new XAttribute("val", size)), new XElement(S + "name", new XAttribute("val", "Times New Roman")));
        XElement Fill(string pattern, string? color = null) => new(S + "fill", new XElement(S + "patternFill",
            new XAttribute("patternType", pattern), color == null ? null : new XElement(S + "fgColor", new XAttribute("rgb", color)),
            color == null ? null : new XElement(S + "bgColor", new XAttribute("indexed", 64))));
        XElement Border(bool visible) => new(S + "border", new[] { "left", "right", "top", "bottom", "diagonal" }
            .Select(side => new XElement(S + side, visible && side != "diagonal" ? new XAttribute("style", "thin") : null)));
        XElement Format(int font, int fill, int border, string align, int numberFormat = 0) => new(S + "xf",
            new XAttribute("numFmtId", numberFormat), new XAttribute("fontId", font), new XAttribute("fillId", fill),
            new XAttribute("borderId", border), new XAttribute("xfId", 0), new XAttribute("applyFont", 1),
            new XAttribute("applyFill", 1), new XAttribute("applyBorder", 1), new XAttribute("applyAlignment", 1),
            new XAttribute("applyNumberFormat", 1), new XElement(S + "alignment", new XAttribute("horizontal", align),
                new XAttribute("vertical", "center"), new XAttribute("wrapText", 1)));
        return new(new XElement(S + "styleSheet",
            new XElement(S + "numFmts", new XAttribute("count", 1), new XElement(S + "numFmt", new XAttribute("numFmtId", 164), new XAttribute("formatCode", "0.##"))),
            new XElement(S + "fonts", new XAttribute("count", 5), Font(10), Font(12, bold: true), Font(16, bold: true), Font(12, italic: true), Font(10, bold: true)),
            new XElement(S + "fills", new XAttribute("count", 3), Fill("none"), Fill("gray125"), Fill("solid", "FFD9D9D9")),
            new XElement(S + "borders", new XAttribute("count", 2), Border(false), Border(true)),
            new XElement(S + "cellStyleXfs", new XAttribute("count", 1), new XElement(S + "xf",
                new XAttribute("numFmtId", 0), new XAttribute("fontId", 0), new XAttribute("fillId", 0), new XAttribute("borderId", 0))),
            new XElement(S + "cellXfs", new XAttribute("count", 12),
                Format(0, 0, 0, "left"), Format(1, 0, 0, "left"), Format(2, 0, 0, "center"),
                Format(4, 0, 1, "center"), Format(4, 2, 1, "center"), Format(0, 0, 1, "center"),
                Format(0, 2, 1, "center"), Format(0, 0, 1, "left"), Format(0, 0, 1, "right", 164),
                Format(3, 0, 0, "center"), Format(1, 0, 0, "center"), Format(0, 0, 0, "left")),
            new XElement(S + "cellStyles", new XAttribute("count", 1), new XElement(S + "cellStyle", new XAttribute("name", "Normal"),
                new XAttribute("xfId", 0), new XAttribute("builtinId", 0)))));
    }
}
