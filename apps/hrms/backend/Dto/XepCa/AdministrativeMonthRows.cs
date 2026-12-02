namespace HrmsApi.Dto.XepCa;

public sealed class AdministrativeEmployeeRow
{
    public long JobId { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string MaBoPhan { get; set; } = "";
    public string? MaChucVu { get; set; }
    public string TrangThaiNhanVien { get; set; } = "";
    public DateTime? NgayNghiViec { get; set; }
}
public sealed class AdministrativeHolidayRow
{
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
}
public sealed class AdministrativeCandidate
{
    public PhanCongCaDto Schedule { get; set; } = new();
    public string Message { get; set; } = "";
}
