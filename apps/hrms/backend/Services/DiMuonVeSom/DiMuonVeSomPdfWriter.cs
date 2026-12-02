using System.Globalization;
using System.Text;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Infrastructure;
using PdfSharp;
using PdfSharp.Drawing;
using PdfSharp.Pdf;

namespace HrmsApi.Services.DiMuonVeSom;

public sealed class DiMuonVeSomPdfWriter(IConfiguration configuration)
{
    private static readonly string[] Headers = ["STT", "Mã NV", "Họ và tên", "Ngày sinh", "Giới tính", "Bộ phận",
        "Mã ca", "Tên ca", "Bắt đầu", "Kết thúc", "Ca đêm", "Ngày công", "Giờ vào", "Giờ ra", "Đi trễ\n(phút)", "Về sớm\n(phút)", "Tình trạng"];
    private static readonly double[] Widths = [28, 49, 125, 58, 40, 112, 45, 104, 48, 48, 39, 59, 49, 49, 43, 43, 55];

    public byte[] Create(DiMuonVeSomFilter filter, IReadOnlyList<DiMuonVeSomDto> rows, DateTime preparedAt, CancellationToken cancellationToken = default)
    {
        HrmsPdfFonts.Initialize(configuration);
        var body = new XFont("HrmsReport", 8.5, XFontStyleEx.Regular, new XPdfFontOptions(PdfFontEncoding.Unicode));
        var bold = new XFont("HrmsReport", 8.5, XFontStyleEx.Bold, new XPdfFontOptions(PdfFontEncoding.Unicode));
        var title = new XFont("HrmsReport", 17, XFontStyleEx.Bold, new XPdfFontOptions(PdfFontEncoding.Unicode));
        var small = new XFont("HrmsReport", 9, XFontStyleEx.Regular, new XPdfFontOptions(PdfFontEncoding.Unicode));
        using var document = new PdfDocument();
        document.Info.Title = DiMuonVeSomReportText.Title;
        document.Info.Author = "HRMS";
        var teal = new XSolidBrush(XColor.FromArgb(15, 118, 110));
        var gray = new XSolidBrush(XColor.FromArgb(71, 85, 105));
        var border = new XPen(XColor.FromArgb(203, 213, 225), .4);
        var alternatingFill = new XSolidBrush(XColor.FromArgb(248, 250, 252));
        string summary = DiMuonVeSomReportText.Summary(rows);
        string filterText = DiMuonVeSomReportText.Filters(filter);
        string preparedText = $"Lập lúc: {preparedAt:dd/MM/yyyy HH:mm} (UTC+7)";
        double totalColumnWidth = Widths.Sum();
        const double margin = 24, lineHeight = 11.5;
        PdfPage page = null!;
        XGraphics graphics = null!;
        double y = 0, width = 0;
        double[] widths = [];
        List<string>[]? headerCells = null;
        List<string>? filterLines = null;

        void NewPage()
        {
            graphics?.Dispose();
            page = document.AddPage(); page.Size = PageSize.A3; page.Orientation = PageOrientation.Landscape;
            graphics = XGraphics.FromPdfPage(page);
            width = page.Width.Point - margin * 2;
            if (widths.Length == 0)
            {
                widths = Widths.Select(w => w * width / totalColumnWidth).ToArray();
                headerCells = Headers.Select((text, i) => Wrap(graphics, text, bold, widths[i] - 8)).ToArray();
                filterLines = Wrap(graphics, filterText, small, width);
            }
            graphics.DrawString(DiMuonVeSomReportText.Title, title, teal, new XRect(margin, 23, width, 25), XStringFormats.TopCenter);
            y = 56;
            foreach (var line in filterLines!)
            { graphics.DrawString(line, small, gray, new XRect(margin, y, width, 13), XStringFormats.TopLeft); y += 13; }
            graphics.DrawString(summary, small, gray, new XRect(margin, y + 3, width, 14), XStringFormats.TopLeft);
            graphics.DrawString(preparedText, small, gray, new XRect(margin, y + 3, width, 14), XStringFormats.TopRight);
            y += 26;
            DrawCells(headerCells!, 35, true, false);
        }
        void DrawCells(List<string>[] cells, double height, bool header, bool alternate)
        {
            double x = margin;
            if (header) graphics.DrawRectangle(teal, margin, y, width, height);
            else if (alternate) graphics.DrawRectangle(alternatingFill, margin, y, width, height);
            for (int i = 0; i < cells.Length; i++)
            {
                graphics.DrawRectangle(border, x, y, widths[i], height);
                double textY = y + (height - cells[i].Count * lineHeight) / 2;
                foreach (string line in cells[i])
                {
                    graphics.DrawString(line, header ? bold : body, header ? XBrushes.White : XBrushes.Black,
                        new XRect(x + 4, textY, widths[i] - 8, lineHeight + 2), XStringFormats.TopLeft);
                    textY += lineHeight;
                }
                x += widths[i];
            }
            y += height;
        }

        try
        {
            NewPage();
            if (rows.Count == 0)
                graphics.DrawString("Không có dữ liệu phù hợp bộ lọc.", small, gray, new XRect(margin, y + 18, width, 20), XStringFormats.TopCenter);
            for (int i = 0; i < rows.Count; i++)
            {
                cancellationToken.ThrowIfCancellationRequested();
                var r = rows[i];
                string[] values = [(i + 1).ToString(CultureInfo.InvariantCulture), r.MaNhanVien, r.HoVaTen,
                    DiMuonVeSomReportText.Date(r.NgaySinh), r.GioiTinh, string.Join(" - ", new[] { r.MaBoPhan, r.TenBoPhan }.Where(s => !string.IsNullOrWhiteSpace(s))),
                    r.MaCa ?? "", r.TenCa ?? "", r.GioBatDau ?? "", r.GioKetThuc ?? "", r.TinhCaDem.HasValue ? (r.TinhCaDem.Value ? "Có" : "Không") : "",
                    DiMuonVeSomReportText.Date(r.NgayChamCong), r.GioVao, r.GioRa,
                    r.DiTre.ToString(CultureInfo.InvariantCulture), r.VeSom.ToString(CultureInfo.InvariantCulture), r.TinhTrang ?? ""];
                var cells = values.Select((text, col) => Wrap(graphics, text, body, widths[col] - 8)).ToArray();
                double height = Math.Max(26, cells.Max(lines => lines.Count) * lineHeight + 10);
                if (y + height > page.Height.Point - 38) NewPage();
                DrawCells(cells, height, false, i % 2 != 0);
            }
        }
        finally { graphics?.Dispose(); }
        for (int i = 0; i < document.PageCount; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var current = document.Pages[i];
            using var footer = XGraphics.FromPdfPage(current, XGraphicsPdfPageOptions.Append);
            footer.DrawString("Nguồn: VwDiMuonVeSom | Đơn vị đi trễ/về sớm: phút", small, gray,
                new XRect(margin, current.Height.Point - 26, width, 14), XStringFormats.TopLeft);
            footer.DrawString($"Trang {i + 1} / {document.PageCount}", small, gray,
                new XRect(margin, current.Height.Point - 26, width, 14), XStringFormats.TopRight);
        }
        using var buffer = new MemoryStream();
        document.Save(buffer, false);
        return buffer.ToArray();
    }

    private static List<string> Wrap(XGraphics graphics, string text, XFont font, double width)
    {
        var lines = new List<string>();
        foreach (var paragraph in (text ?? "").Normalize(NormalizationForm.FormC).Replace("\r", "").Split('\n'))
        {
            string line = "";
            foreach (var word in paragraph.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            {
                string candidate = line.Length == 0 ? word : line + " " + word;
                if (graphics.MeasureString(candidate, font).Width <= width) { line = candidate; continue; }
                if (line.Length > 0) { lines.Add(line); line = ""; }
                foreach (char ch in word)
                {
                    if (line.Length > 0 && graphics.MeasureString(line + ch, font).Width > width) { lines.Add(line); line = ""; }
                    line += ch;
                }
            }
            lines.Add(line);
        }
        return lines;
    }

}
