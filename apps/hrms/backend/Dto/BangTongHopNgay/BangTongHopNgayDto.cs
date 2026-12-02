namespace HrmsApi.Dto.BangTongHopNgay;

public sealed class BangTongHopNgayDto
{
    public int Thang { get; set; }
    public int Nam { get; set; }
    public DateTime? TuNgay { get; set; }
    public DateTime? DenNgay { get; set; }
    public DateTime? NgayChot { get; set; }
    public string? TrangThai { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? Ho { get; set; }
    public string? TenDem { get; set; }
    public string? Ten { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaCa { get; set; }
    public string? KyHieuCa { get; set; }
    public DateTime? NgayChamCong { get; set; }
    // SQL style 126 preserves the date for datetime sources and the clock for time sources.
    public string? GioVao { get; set; }
    public string? GioRa { get; set; }
    public decimal? SoPhutLamViec { get; set; }
    public decimal? SoGioLamViec { get; set; }
    public string? MaLoaiNghiPhep { get; set; }
    public bool? LaNgayLe { get; set; }
    public string? HienThiCa { get; set; }
    public string? DanhGiaNgayCong { get; set; }
    public string? TrangThaiCong { get; set; }
    public decimal NgayNghiPhep { set; get; }
    public decimal NgayNghiHuongLuong { set; get; }
    public decimal NghiLe {  set; get; }
    public decimal NgayNghiKhongHuongLuong { set; get; }
    public decimal OTNgayLe {  set; get; }
    public decimal OTNgayThuong {  set; get; }
}
