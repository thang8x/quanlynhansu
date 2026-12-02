using System.ComponentModel.DataAnnotations;
using HrmsApi.Constants;

namespace HrmsApi.Dto.TuyenDung;

public class TuyenDungCreateInput : IValidatableObject
{
    public DateTime? NgayTiepNhanHoSo { get; set; }
    public DateTime? NgayTiepNhan { get; set; }
    public DateTime? NgaySinh { get; set; }
    [StringLength(255, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string? GhiChu { get; set; }

    [Required(ErrorMessage = ErrorMessagesCode.Validation.Required)]
    [StringLength(10, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string Ho { get; set; } = string.Empty;
    [Required(ErrorMessage = ErrorMessagesCode.Validation.Required),
        StringLength(30, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string TenDem { get; set; } = string.Empty;
    [Required(ErrorMessage = ErrorMessagesCode.Validation.Required)]
    [StringLength(20, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string Ten { get; set; } = string.Empty;
    [Required(ErrorMessage = ErrorMessagesCode.Validation.Required),
        RegularExpression("^[MFO]$", ErrorMessage = ErrorMessagesCode.Validation.InvalidFormat)]
    public string GioiTinh { get; set; } = string.Empty;
    [StringLength(13, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string? SoDienThoai { get; set; }
    [StringLength(100, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)
        , EmailAddress(ErrorMessage = ErrorMessagesCode.Validation.InvalidFormat)]
    public string? Email { get; set; }
    [StringLength(13, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string? SoCCCD { get; set; }

    public DateTime? NgayCap { get; set; }

    [StringLength(5, ErrorMessage = ErrorMessagesCode.Validation.MaxLength)]
    public string? NoiCap { get; set; }
    public decimal TongThuNhapThoaThuan { get; set; } = 0.0m;
    public decimal LuongCoBan { get; set; } = 0.0m;
    public decimal LuongThuViec { get; set; } = 0.0m;
    [Required, StringLength(2, MinimumLength = 2)] public string MaBoPhanDuKien { get; set; } = string.Empty;
    [Required, StringLength(4, MinimumLength = 4)] public string MaChucVuDuKien { get; set; } = string.Empty;
    public DateTime? NgayBatDauLamViec { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        foreach (var (field, value) in new[] { (nameof(TongThuNhapThoaThuan), TongThuNhapThoaThuan), (nameof(LuongCoBan), LuongCoBan), (nameof(LuongThuViec), LuongThuViec) })
            if (value < 0 || value > 9999999999999999.99m)
                yield return new ValidationResult(ErrorMessagesCode.Validation.InvalidFormat, [field]);
        if (NgaySinh.HasValue && (NgaySinh.Value == default || NgaySinh.Value.Date > DateTime.Today))
            yield return new ValidationResult(ErrorMessagesCode.Validation.InvalidFormat, [nameof(NgaySinh)]);
        if (NgayCap.HasValue && (NgayCap.Value == default || NgayCap.Value.Date > DateTime.Today || NgayCap.Value.Date < NgaySinh?.Date))
            yield return new ValidationResult(ErrorMessagesCode.Validation.InvalidFormat, [nameof(NgayCap)]);
        if (NgayTiepNhan.HasValue && NgayTiepNhan.Value.Date < NgayTiepNhanHoSo?.Date)
            yield return new ValidationResult(ErrorMessagesCode.Validation.InvalidFormat, [nameof(NgayTiepNhan)]);
        if (NgayBatDauLamViec.HasValue && NgayBatDauLamViec.Value.Date < (NgayTiepNhan ?? NgayTiepNhanHoSo)?.Date)
            yield return new ValidationResult(ErrorMessagesCode.Validation.InvalidFormat, [nameof(NgayBatDauLamViec)]);
    }
}

public class TuyenDungUpdateInput : TuyenDungCreateInput
{
    [Range(1, long.MaxValue)] public long Id { get; set; }
}

public class UpdateTuyenDungStatusInput
{
    [Range(1, long.MaxValue)] public long Id { get; set; }
    public TuyenDungStatus TrangThai { get; set; }
}

public class ConfirmNhanViecInput
{
    [Range(1, long.MaxValue)] public long Id { get; set; }
    public DateTime NgayBatDauLamViec { get; set; }
}
