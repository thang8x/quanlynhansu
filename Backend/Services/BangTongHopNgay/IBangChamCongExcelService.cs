namespace HrmsApi.Services.BangTongHopNgay;

public sealed record BangChamCongExcelFile(byte[] Content, string FileName)
{
    public const string ContentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
}

public interface IBangChamCongExcelService
{
    Task<BangChamCongExcelFile> ExportAsync(int thang, int nam,
        string? maBoPhan = null, string? maNhanVien = null, CancellationToken cancellationToken = default);
}
