using System.ComponentModel.DataAnnotations;
using HotChocolate.Types;

namespace HrmsApi.Dto.HopDongLaoDong;

public class HopDongFields
{
    [Required, StringLength(30)] public string SoHopDongLaoDong { get; set; } = "";
    [Required, StringLength(5)] public string MaLoaiHopDong { get; set; } = "";
    [StringLength(2)] public string? MaBoPhan { get; set; }
    [StringLength(4)] public virtual string? MaChucVu { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayKyHopDong { get; set; }
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayBatDau { get; set; }
    [GraphQLType(typeof(DateType))] public virtual DateTime? NgayKetThuc { get; set; }
    public decimal LuongCoBan { get; set; }
    public decimal? MucDongBHXH { get; set; }
    public decimal? LuongPhuCap { get; set; }
    public decimal TongThuNhap { get; set; }
    public decimal LuongThuViec { get; set; }
    [StringLength(500)] public string? GhiChu { get; set; }
    public List<CreateHopDongPhuCapInput>? PhuCaps { get; set; }
}
public class CreateHopDongInput : HopDongFields
{
    [Required, StringLength(6)] public string MaNhanVien { get; set; } = "";
    public string TrangThaiHopDong { get; set; } = "DRAFT";
}
public class UpdateHopDongInput : HopDongFields
{
    [Required, StringLength(15)]
    public string Id { get; set; } = "";
}
public class CreateHopDongThuViecTuTiepNhanInput : HopDongFields
{
    [GraphQLType(typeof(NonNullType<DateType>))] public override DateTime? NgayKetThuc { get; set; }
    [Required, StringLength(4), GraphQLType(typeof(NonNullType<StringType>))] public override string? MaChucVu { get; set; }
    public long TiepNhanId { get; set; }
    [Required, StringLength(6)] public string MaNhanVienQuanLy { get; set; } = "000000";
    // Required employee fields unavailable in the reception record; source fields are overwritten server-side.
    public HopDongNhanVienBoSungInput ThongTinNhanVienBoSung { get; set; } = new();
}
public class HopDongNhanVienBoSungInput
{
    [Required, StringLength(5)] public string DanToc { get; set; } = "";
    [Required, StringLength(5)] public string TonGiao { get; set; } = "";
    [Required, StringLength(5)] public string NoiSinh { get; set; } = "";
    [Required, StringLength(100)] public string DiaChiThuongTru { get; set; } = "";
    [StringLength(100)] public string? DiaChiLienHe { get; set; }
    [Required, StringLength(5)] public string TrinhDoHocVan { get; set; } = "";
    [Required, StringLength(5)] public string TrinhDoChuyenMon { get; set; } = "";
    [Required, StringLength(20)] public string CCCD { get; set; } = "";
    [GraphQLType(typeof(NonNullType<DateType>))] public DateTime NgayCap { get; set; }
    [Required, StringLength(5)] public string NoiCap { get; set; } = "";
}
public class CreateHopDongPhuCapInput
{
    [Required, StringLength(5)] public string MaPhuCap { get; set; } = "";
    public decimal SoTien { get; set; }
    public decimal? TyLe { get; set; }
    public int? MucTinh { get; set; }
    public string? GhiChu { get; set; }
}
public class ChuyenTrangThaiHopDongInput
{
    [Required, StringLength(15)] public string Id { get; set; } = "";
    public string TrangThaiMoi { get; set; } = "";
    [StringLength(500)] public string? GhiChu { get; set; }
}
public class DanhSachHopDongInput
{
    [System.ComponentModel.DefaultValue(false)]
    public bool ChiSapHetHan { get; set; }
    public string? Keyword { get; set; }
    public string? MaNhanVien { get; set; }
    public string? MaLoaiHopDong { get; set; }
    public string? MaBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TrangThaiHopDong { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? TuNgay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? DenNgay { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayBatDauTu { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayBatDauDen { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKetThucTu { get; set; }
    [GraphQLType(typeof(DateType))] public DateTime? NgayKetThucDen { get; set; }
    public int PageIndex { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? SortField { get; set; }
    public string? SortDirection { get; set; }
}

