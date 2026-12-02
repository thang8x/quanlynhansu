using System.ComponentModel.DataAnnotations;
using HotChocolate.Types;
namespace HrmsApi.Dto.QuyetDinhNhanSu;

public class QuyetDinhSaveInput
{
    [MaxLength(50)] public string? SoQuyetDinh { get; set; }
    [Required, MaxLength(5), RegularExpression(@"09\S{0,3}")] public string LoaiQuyetDinh { get; set; } = "";
    public string PhamViApDung { get; set; } = "DEPARTMENT";
    public string CachXacDinhDoiTuong { get; set; } = "B";
    [GraphQLType(typeof(DateType))] public DateTime NgayQuyetDinh { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime NgayHieuLuc { get; set; }
    [Required, MaxLength(250)] public string TieuDe { get; set; } = "";
    [MaxLength(1000)] public string? LyDo { get; set; }
    [MaxLength(1000)] public string? GhiChu { get; set; }
    public List<QuyetDinhEmployeeInput> NhanViens { get; set; } = [];
}
public class QuyetDinhUpdateInput : QuyetDinhSaveInput
{
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string RowVersion { get; set; } = "";
}
public class QuyetDinhStatusInput
{
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string RowVersion { get; set; } = "";
    public string TrangThai { get; set; } = "";
}
public class QuyetDinhEmployeeInput
{
    [Required, RegularExpression(@"\d{6}")] public string MaNhanVien { get; set; } = "";
    public string NguonDoiTuong { get; set; } = "N";
    [MaxLength(500)] public string? LyDoNgoaiLe { get; set; }
    public List<QuyetDinhAppointmentInput> BoNhiems { get; set; } = [];
    public List<QuyetDinhSalaryInput> Luongs { get; set; } = [];
}
public class QuyetDinhAppointmentInput
{
    [MaxLength(2)] public string? MaBoPhanMoi { get; set; }
    [MaxLength(4)] public string? MaChucVuMoi { get; set; }
    public string LoaiBienDong { get; set; } = "D";
    [GraphQLType(typeof(DateType))] public DateTime NgayHieuLuc { get; set; }
    [MaxLength(500)] public string? LyDo { get; set; }
}
public class QuyetDinhSalaryInput
{
    [GraphQLType(typeof(IdType))] public long ThanhPhanLuongId { get; set; }
    public decimal GiaTriCu { get; set; }
    public string CachTinhCu { get; set; } = "CO_DINH";
    public string DonViGiaTriCu { get; set; } = "V";
    [GraphQLType(typeof(IdType))] public long? MucTinhHangMucCuId { get; set; }
    public decimal GiaTriMoi { get; set; }
    public string CachTinhMoi { get; set; } = "CO_DINH";
    public string DonViGiaTriMoi { get; set; } = "V";
    [GraphQLType(typeof(IdType))] public long? MucTinhHangMucMoiId { get; set; }
    [MaxLength(1)] public string? PhuongThuc { get; set; }
    public decimal? TyLeDieuChinh { get; set; }
    [MaxLength(1)] public string? NguonGiaTri { get; set; }
    [MaxLength(500)] public string? LyDoDieuChinh { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime NgayBatDau { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKetThuc { get; set; }
}
public class QuyetDinhDto
{
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string? SoQuyetDinh { get; set; }
    public string LoaiQuyetDinh { get; set; } = "";
    public string? TenLoaiQuyetDinh { get; set; }
    public string PhamViApDung { get; set; } = "";
    public string CachXacDinhDoiTuong { get; set; } = "";
    [GraphQLType(typeof(DateType))] public DateTime NgayQuyetDinh { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime NgayHieuLuc { get; set; }
    public string TieuDe { get; set; } = "";
    public string? LyDo { get; set; }
    public string? GhiChu { get; set; }
    public string TrangThai { get; set; } = "";
    public bool DaChotDanhSach { get; set; }
    public DateTime? NgayChotDanhSach { get; set; }
    public string NguoiDeXuat { get; set; } = "";
    public DateTime NgayDeXuat { get; set; }
    public string? NguoiBanHanh { get; set; }
    public DateTime? NgayBanHanh { get; set; }
    public string CreatedBy { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    [GraphQLIgnore] public byte[] VersionBytes { get; set; } = [];
    private string _rowVersion = "";
    public string RowVersion { get => VersionBytes.Length == 8 ? "0x" + Convert.ToHexString(VersionBytes) : _rowVersion; set => _rowVersion = value; }
    public int SoNhanVien { get; set; }
    public List<QuyetDinhDepartmentDto> BoPhans { get; set; } = [];
    public List<QuyetDinhEmployeeDto> NhanViens { get; set; } = [];
}
public class QuyetDinhEmployeeDto
{
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string HoTen { get; set; } = "";
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public string NguonDoiTuong { get; set; } = "";
    public string TrangThai { get; set; } = "";
    public string? LyDoNgoaiLe { get; set; }
    public List<QuyetDinhAppointmentDto> BoNhiems { get; set; } = [];
    public List<QuyetDinhSalaryDto> Luongs { get; set; } = [];
}
public class QuyetDinhAppointmentDto : QuyetDinhAppointmentInput
{
    [GraphQLIgnore] public long QuyetDinhNhanSuNhanVienId { get; set; }
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string? MaBoPhanCu { get; set; }
    public string? TenBoPhanCu { get; set; }
    public string? TenBoPhanMoi { get; set; }
    public string? MaChucVuCu { get; set; }
    public string? TenChucVuCu { get; set; }
    public string? TenChucVuMoi { get; set; }
}
public class QuyetDinhSalaryDto : QuyetDinhSalaryInput
{
    public bool TinhDongBHXH { get; set; }
    [GraphQLIgnore] public long QuyetDinhNhanSuNhanVienId { get; set; }
    [GraphQLType(typeof(IdType))] public long Id { get; set; }
    public string? MaThanhPhanLuong { get; set; }
    public string? TenThanhPhanLuong { get; set; }
}
public class QuyetDinhPage
{
    public List<QuyetDinhDto> Items { get; set; } = [];
    public int TotalRecords { get; set; }
    public int PageIndex { get; set; }
    public int PageSize { get; set; }
}

public class QuyetDinhDepartmentDto { [GraphQLIgnore] public long QuyetDinhId { get; set; } public string? MaBoPhan { get; set; } public string? TenBoPhan { get; set; } }
