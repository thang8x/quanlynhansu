using System.Globalization;
using System.Text;
using HrmsApi.Dto.BaoHiemXaHoi;
using HrmsApi.Infrastructure;
using PdfSharp;
using PdfSharp.Drawing;
using PdfSharp.Pdf;

namespace HrmsApi.Services.BaoHiemXaHoi;

public sealed class BHXHToKhaiPdfWriter(IConfiguration configuration)
{
    public byte[] Create(BHXHHoSoDto record)
    {
        HrmsPdfFonts.Initialize(configuration);

        using var document = new PdfDocument();
        document.Info.Title = "Tờ khai TK1-TS";
        var page = document.AddPage();
        page.Size = PageSize.A4;
        using (var graphics = XGraphics.FromPdfPage(page))
        {
            DrawForm(graphics, record);
        }

        using var buffer = new MemoryStream();
        document.Save(buffer, false);
        return buffer.ToArray();
    }

    private static void DrawForm(XGraphics graphics, BHXHHoSoDto record)
    {
        const double left = 53, right = 559, center = 306;
        var body = Font(12);
        var bold = Font(12, XFontStyleEx.Bold);
        var italic = Font(12, XFontStyleEx.Italic);
        var small = Font(10, XFontStyleEx.Italic);
        var dots = new XPen(XColors.Black, .55) { DashStyle = XDashStyle.Dot };
        var line = new XPen(XColors.Black, .6);

        void Text(string value, double x, double y, XFont? font = null) =>
            graphics.DrawString(value, font ?? body, XBrushes.Black, x, y);

        void Center(string value, double x, double y, XFont? font = null)
        {
            font ??= body;
            Text(value, x - graphics.MeasureString(value, font).Width / 2, y, font);
        }

        double Label(string value, double x, double y, XFont? font = null)
        {
            font ??= body;
            Text(value, x, y, font);
            return x + graphics.MeasureString(value, font).Width;
        }

        void Dotted(double x, double end, double y, string? value = null)
        {
            graphics.DrawLine(dots, x, y + 1, end, y + 1);
            if (string.IsNullOrWhiteSpace(value)) return;
            string clean = string.Join(" ", value.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries))
                .Normalize(NormalizationForm.FormC);
            double width = end - x - 4;
            double size = Math.Min(12, 12 * width / graphics.MeasureString(clean, body).Width);
            Text(clean, x + 2, y - 2, size < 12 ? Font(size) : body);
        }

        void Field(string label, double x, double y, double end, string? value = null) =>
            Dotted(Label(label, x, y) + 4, end, y, value);

        void Checkbox(string label, double x, double y, bool selected = false)
        {
            graphics.DrawRectangle(line, x, y - 8, 8, 8);
            if (selected)
            {
                graphics.DrawLine(line, x + 1.5, y - 4, x + 3.5, y - 1.5);
                graphics.DrawLine(line, x + 3.5, y - 1.5, x + 7, y - 7);
            }
            Text(label, x + 12, y);
        }

        Center("Mẫu TK1-TS", 461, 33, Font(10, XFontStyleEx.Bold));
        Center("(Ban hành kèm theo Quyết định số 366/QĐ-BHXH", 461, 45, small);
        Center("ngày 29/4/2026 của BHXH Việt Nam)", 461, 56, small);
        Center("CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM", center, 74, Font(15, XFontStyleEx.Bold));
        Center("Độc lập - Tự do - Hạnh phúc", center, 92, Font(14, XFontStyleEx.Bold));
        graphics.DrawLine(line, 218, 96, 394, 96);
        Center("TỜ KHAI", center, 132, Font(16, XFontStyleEx.Bold));
        Center("ĐĂNG KÝ, ĐIỀU CHỈNH THÔNG TIN THAM GIA BẢO HIỂM XÃ HỘI, BẢO HIỂM Y TẾ",
            center, 156, Font(12, XFontStyleEx.Bold));
        Dotted(Label("Mã số BHXH:", 197, 181, Font(14, XFontStyleEx.Bold)) + 5, 416, 181, record.SoSoBHXH);

        Text("A. Đăng ký tham gia", left, 212, bold);
        Text("I. Thông tin chung", left, 233, bold);
        Field("[01]. Họ và tên:", left, 257, 357, record.HoTen);
        Text("[02]. Giới tính: -", 363, 257);
        Checkbox("Nam", 453, 257, record.GioiTinh == "M");
        Text("-", 515, 257);
        Checkbox("Nữ", 525, 257, record.GioiTinh == "F");
        Field("[03]. Ngày, tháng, năm sinh:", left, 278, 283,
            record.NgaySinh?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture));
        Field("[04]. Số CCCD/ĐDCN/hộ chiếu:", 288, 278, right, record.CCCD);
        Field("[05]. Dân tộc:", left, 299, 194, record.TenDanToc);
        Field("[06]. Quốc tịch:", 199, 299, 356);
        Field("[07]. Số điện thoại:", 362, 299, right, record.SoDienThoai);
        Field("[08]. Địa chỉ email:", left, 320, right, record.Email);

        double clinic = Label("[09] Nơi đăng ký khám, chữa bệnh ban đầu ", left, 341);
        Text("(không áp dụng đối với người tham gia BHXH tự nguyện,", clinic, 341, italic);
        double continuation = Label("BHTNLĐ theo hình thức tự nguyện):", left, 356, italic) + 4;
        string? clinicValue = record.TenNoiKhamChuaBenh ?? record.MaNoiKhamChuaBenh;
        if (!string.IsNullOrWhiteSpace(clinicValue) && graphics.MeasureString(clinicValue, body).Width > right - continuation)
        {
            var (firstLine, secondLine) = SplitAtWidth(graphics, clinicValue, body, right - continuation - 4);
            Dotted(continuation, right, 356, firstLine);
            Dotted(left, right, 369, secondLine);
        }
        else
        {
            Dotted(continuation, right, 356, clinicValue);
        }

        Text("[10]. Đăng ký nhận kết quả giải quyết thủ tục hành chính:", left, 388);
        Text("-", 355, 388);
        Checkbox("Bản điện tử", 364, 388);
        Text("-", 473, 388);
        Checkbox("Bản giấy", 482, 388);
        Text("[11] Địa chỉ nhận bản giấy:", left, 409);
        Field("[11.1]. số nhà, đường/phố, thôn/xóm:", left, 430, right,
            string.IsNullOrWhiteSpace(record.DiaChiLienHe) ? record.DiaChiThuongTru : record.DiaChiLienHe);
        Field("[11.2]. Xã, phường, đặc khu:", left, 451, 339);
        Field("[11.3]. Tỉnh, thành phố:", 344, 451, right);

        double info = Label("II. Thông tin bổ sung ", left, 472, bold);
        Text("(áp dụng đối với (1) chủ hộ kinh doanh; (2) người quản lý doanh nghiệp không", info, 472, italic);
        Text("hưởng tiền lương, (2) Người quản lý điều hành hợp tác xã, liên hiệp hợp tác xã không hưởng tiền", left, 488, italic);
        Text("lương, (4) tham gia BHXH tự nguyện, (5) tham gia BHTNLĐ theo hình thức tự nguyện đăng ký tham", left, 504, italic);
        Text("gia lần đầu và (6) Các trường hợp đăng ký tham gia lại; đăng ký thay đổi phương thức đóng, mức", left, 520, italic);
        Text("thu nhập làm căn cứ đóng)", left, 536, italic);
        Field("[12]. Mức tiền đóng:", left, 557, 284);
        Field("[13]. Phương thức đóng:", 289, 557, right);
        double job = Label("[14]. Nghề, công việc, thời gian và nơi làm việc ", left, 578);
        Text("(áp dụng đối với người tham gia BHTNLĐ tự nguyện):", job, 578, italic);
        Dotted(left, right - 49, 594);
        Field("[15]. Đối tượng tham gia:", left, 615, right);
        Text("B. Điều chỉnh thông tin", left, 636, bold);
        Field("[16]. Nội dung đề nghị:", left, 657, right, record.DangKyLanDau
            ? "Cấp mới sổ bảo hiểm xã hội"
            : "Điều chỉnh thông tin đơn vị đóng bảo hiểm xã hội");
        Dotted(left, right, 679);
        Field("[17]. Giấy tờ kèm theo (nếu có):", left, 700, right);
        Dotted(left, right, 721);

        Center("XÁC NHẬN CỦA ĐƠN VỊ", 165, 751, bold);
        Center("(áp dụng đối với người lao động đang tham", 165, 767, italic);
        Center("gia BHXH bắt buộc thay đổi họ, tên đệm,", 165, 783, italic);
        Center("tên; ngày, tháng, năm sinh)", 165, 799, italic);

        string declarationDate = record.NgayLapToKhai is { } date
            ? $"………, ngày {date.Day:00} tháng {date.Month:00} năm {date.Year:0000}"
            : "………, ngày …… tháng …… năm ………";
        Center(declarationDate, 422, 751, italic);
        Center("Tôi chịu trách nhiệm trước pháp luật", 422, 767, italic);
        Center("về nội dung kê khai.", 422, 783, italic);
        Center("Người kê khai", 422, 799, bold);
        Center("(Ký, ghi rõ họ, tên)", 422, 815, italic);
    }

    private static (string First, string Remainder) SplitAtWidth(XGraphics graphics, string text, XFont font, double width)
    {
        int length = 0;
        while (length < text.Length && graphics.MeasureString(text[..(length + 1)], font).Width <= width)
        {
            length++;
        }
        if (length == text.Length) return (text, "");
        int space = text.LastIndexOf(' ', Math.Max(0, length - 1));
        if (space > 0) length = space;
        return (text[..length], text[length..]);
    }

    private static XFont Font(double size, XFontStyleEx style = XFontStyleEx.Regular) =>
        new("HrmsForm", size, style, new XPdfFontOptions(PdfFontEncoding.Unicode));
}
