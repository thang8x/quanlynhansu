namespace HrmsApi.Dto.DongBoChamCong;

public sealed class AttendanceReadFile
{
    public string FileName { get; set; } = "";
    public long Size { get; set; }
    public string Hash { get; set; } = "";
    public ExcelImportProfile Profile { get; set; } = new();
    public List<RawAttendanceEvent> Rows { get; set; } = [];
}
public sealed class DotDongBoDto
{
    public long Id { get; set; }
    public int? MaThietBi { get; set; }
    public string PhuongThuc { get; set; } = "";
    public string NguonDuLieu { get; set; } = "";
    public string? TenFile { get; set; }
    public string? FileHashSHA256 { get; set; }
    public long? FileSizeBytes { get; set; }
    public DateTime? BatDauDuLieu { get; set; }
    public DateTime? KetThucDuLieu { get; set; }
    public DateTime BatDauDongBo { get; set; }
    public DateTime? KetThucDongBo { get; set; }
    public int TongBanGhi { get; set; }
    public int SoBanGhiMoi { get; set; }
    public int SoBanGhiTrung { get; set; }
    public int SoBanGhiLoi { get; set; }
    public int SoBanGhiChuaMapping { get; set; }
    public int SoLogDenMuon { get; set; }
    public string TrangThai { get; set; } = "";
    public string? ThongBao { get; set; }
    public string? CreatedBy { get; set; }
    public long? RetryOfDotDongBoId { get; set; }
    [HotChocolate.GraphQLIgnore] [System.Text.Json.Serialization.JsonIgnore] public string ProfileJson { get; set; } = "";
}
public sealed class LoiDongBoDto
{
    public long Id { get; set; }
    public long DotDongBoId { get; set; }
    public int? SoDongExcel { get; set; }
    public int? MaThietBi { get; set; }
    public string? MaNguoiDungMay { get; set; }
    public string? ThoiGianQuetRaw { get; set; }
    public string MaLoi { get; set; } = "";
    public string NoiDungLoi { get; set; } = "";
    public string TrangThai { get; set; } = "";
    public int SoLanThuLai { get; set; }
    public DateTime CreatedAt { get; set; }
}
public sealed class AttendanceStageRow
{
    public int RowNumber { get; set; }
    public string RawData { get; set; } = "";
    public string ValidationStatus { get; set; } = "PENDING";
    public bool IsUnmapped { get; set; }
}
public sealed class AttendanceRawIdentity
{
    public long Id { get; set; }
    public DateTime ThoiGianQuet { get; set; }
    public string? MaNhanVien { get; set; }
}
public sealed class AttendancePeriodRow
{
    public string TrangThai { get; set; } = "";
}
public sealed class AttendanceMappingRow
{
    public string MaNhanVien { get; set; } = "";
}
public sealed class AttendanceDeviceRow
{
    public int MaThietBi { get; set; }
    public bool IsActive { get; set; }
}
