namespace HrmsApi.Dto.XepCa;

/// <summary>Một nhân viên/ca trong báo cáo log chấm công của tháng.</summary>
public sealed class BaoCaoTongHopLogChamCongThangDto
{
    public string? MaNhanVien { get; set; }
    public string? HoTen { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaCa { get; set; }
    public string? TenCa { get; set; }

    /// <summary>Giữ cặp log theo ngày trong danh sách để schema GraphQL không phụ thuộc số ngày của tháng.</summary>
    public List<LogChamCongTheoNgayDto> CacNgay { get; set; } = [];
}

public sealed class LogChamCongTheoNgayDto
{
    public int NgayTrongThang { get; set; }
    public string? LogDau { get; set; }
    public string? LogCuoi { get; set; }
}
