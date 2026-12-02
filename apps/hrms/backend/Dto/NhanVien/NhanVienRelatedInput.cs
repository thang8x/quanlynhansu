using System.ComponentModel.DataAnnotations;

namespace HrmsApi.Dto.NhanVien;

public class NhanVienQuanHeInput
{
    [Required, RegularExpression(@"\A(M|F|H|W|C|O)\z")]
    public string LoaiQuanHe { get; set; } = string.Empty;

    [Required, StringLength(50)]
    public string HoTen { get; set; } = string.Empty;

    [Range(1900, 2100)]
    public int? SinhNam { get; set; }

    public bool NguoiPhuThuoc { get; set; }
    public bool DaMat { get; set; }
}

public class NhanVienQuaTrinhDaoTaoInput
{
    [Required, RegularExpression(@"\A(D|C)\z")]
    public string MucDaoTao { get; set; } = string.Empty;

    [StringLength(100)]
    public string? TruongDaoTao { get; set; }

    [StringLength(100)]
    public string? NoiDungDaoTao { get; set; }

    [StringLength(100)]
    public string? ChungChi { get; set; }

    [RegularExpression(@"\A(0[1-9]|1[0-2])/[0-9]{4}\z")]
    public string? ThangNamHoanThanh { get; set; }
}

public class NhanVienKinhNghiemInput
{
    [Required, RegularExpression(@"\A(P|U)\z")]
    public string LoaiHinhLamViec { get; set; } = string.Empty;

    [StringLength(100)]
    public string? TenCongTy { get; set; }

    [StringLength(100)]
    public string? ChucVu { get; set; }

    [StringLength(100)]
    public string? BoPhan { get; set; }

    [StringLength(5)]
    public string? TinhThanhPho { get; set; }

    [RegularExpression(@"\A(0[1-9]|1[0-2])/[0-9]{4}\z")]
    public string? ThangNamBatDau { get; set; }

    [RegularExpression(@"\A(0[1-9]|1[0-2])/[0-9]{4}\z")]
    public string? ThangNamKetThuc { get; set; }
}

public class NhanVienRelatedInput
{
    public List<NhanVienQuanHeInput>? QuanHe { get; set; }
    public List<NhanVienQuaTrinhDaoTaoInput>? QuaTrinhDaoTao { get; set; }
    public List<NhanVienKinhNghiemInput>? KinhNghiem { get; set; }
}
