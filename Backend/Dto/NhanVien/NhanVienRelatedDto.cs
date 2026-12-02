namespace HrmsApi.Dto.NhanVien;

public class NhanVienQuanHeDto
{
    public int Id { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string? LoaiQuanHe { get; set; }
    public string? HoTen { get; set; }
    public int? SinhNam { get; set; }
    public int? Tuoi { get; set; }
    public bool? NguoiPhuThuoc { get; set; }
    public bool? DaMat { get; set; }
}

public class NhanVienQuaTrinhDaoTaoDto
{
    public int? Id { get; set; }
    public string? MaNhanVien { get; set; }
    public string? MucDaoTao { get; set; }
    public string? TruongDaoTao { get; set; }
    public string? NoiDungDaoTao { get; set; }
    public string? ChungChi { get; set; }
    public string? ThangNamHoanThanh { get; set; }
}

public class NhanVienKinhNghiemDto
{
    public int? Id { get; set; }
    public string? MaNhanVien { get; set; }
    public string? LoaiHinhLamViec { get; set; }
    public string? TenCongTy { get; set; }
    public string? ChucVu { get; set; }
    public string? BoPhan { get; set; }
    public string? TinhThanhPho { get; set; }
    public string? ThangNamBatDau { get; set; }
    public string? ThangNamKetThuc { get; set; }
}
