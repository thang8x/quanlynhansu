using HotChocolate.Types;

namespace HrmsApi.Dto.DoiSoat;

public sealed record KiemTraCongRunResult(int Result, string Msg);

public sealed class KiemTraChotCongDto
{
    public long KyChamCongId { get; set; }
    public string? TrangThaiKy { get; set; }
    public bool SanSangChotCong { get; set; }
    public int SoPhanCaThieuCong { get; set; }
    public int SoDongBiChan { get; set; }
    public string? MaLyDo { get; set; }
    public string LyDo { get; set; } = string.Empty;
    public string? DanhSachMaChan { get; set; }
}

public sealed record KiemTraCongResult(KiemTraCongTongHopDto? TongHop, DoiSoatPage<KiemTraCongChiTietDto> ChiTiet);

public sealed class KiemTraCongTongHopDto
{
    public long KiemTraKyCongId { get; set; }
    public long KyChamCongId { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKiemTra { get; set; }
    public int? TongSoNhanVien { get; set; }
    public int? TongSoCongHanhChinh { get; set; }
    public int? TongSoCongXoayCa { get; set; }
    public int? TongCongDat { get; set; }
    public int? TongCongKhongDat { get; set; }
    // Các tên mới dùng chung số liệu với các trường tổng hợp mà frontend đang gọi.
    public int? SoCongDat => TongCongDat;
    public int? SoCongKhongDat => TongCongKhongDat;
    public int? SoCongCanBoSung { get; set; }
    public int? SoCongCanBoSungTangCa { get; set; }
    public int? SoCongCanLogPhep { get; set; }
    // CU là dữ liệu lưu trữ, MOI là kết quả đọc nguồn công hiện hành.
    public string NguonKetQua { get; set; } = string.Empty;
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? NgayKiemTraGanNhat { get; set; }
    public int? ChayKiemTraLanThu { get; set; }
    public int? KiemTraLanThu => ChayKiemTraLanThu;
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? NgayKiemTraMotNhat => NgayKiemTraGanNhat;
    public bool? SanSangChotCong { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayChotKyChamCong { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
}

public sealed class KiemTraCongChiTietDto
{
    public long KiemTraKyCongDetailId { get; set; }
    public long KiemTraKyCongId { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? HoTen { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgaySinh { get; set; }
    public string? GioiTinh { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaCa { get; set; }
    public bool CongDat { get; set; }
    public string? MaLoi { get; set; }
    public bool BoSungCong { get; set; }
    public long? BoSungNghiPhepRefId { get; set; }
    public bool BoSungTangCa { get; set; }
    public long? TangCaRefId { get; set; }
    public int SoPhutTre { get; set; }
    public int SoPhutVeSom { get; set; }
    public bool CoBiTruLuong { get; set; }
    public long? BangChamCongNgayId { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayChamCong { get; set; }
    public bool BoSungCa { get; set; }
    public string? MaCanhBao { get; set; }
    public string? NoiDungQuyTac { get; set; }
    public bool? ChanChotCong { get; set; }
    public string? LoaiHinhLamViec { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))] public DateTime? NgayKiemTra { get; set; }
}
