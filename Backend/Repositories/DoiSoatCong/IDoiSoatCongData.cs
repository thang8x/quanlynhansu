using HrmsApi.Dto.DoiSoat;

namespace HrmsApi.Repositories.DoiSoatCong;

public interface IDoiSoatCongData
{
    public Task<TaoKyDoiSoatCongResult> TaoKyDoiSoatCongAsync(string maBoPhan, int thang, int nam, CancellationToken ct);
    public Task<KiemTraCongRunResult> KiemTraCongTheoKyAsync(long kyChamCongId, string createdBy,
        string maTinhTrangNghiPhepDuyet, string? trangThaiKyBiChan, bool choPhepDuLieuCu, CancellationToken ct);
    public Task<KiemTraChotCongDto> GetKiemTraChotCongAsync(long kyChamCongId, string actor, CancellationToken ct);
    public Task<KiemTraCongRunResult> VerifyAndSaveCloseCheckAsync(long kyChamCongId, string actor, IUnitOfWorks uow);
    public Task<KiemTraCongResult> GetKetQuaKiemTraCongAsync(long kyChamCongId, DoiSoatPageInput input, CancellationToken ct);
    public Task<DuLieuChuanBiDoiSoat> GetDuLieuChuanBiDoiSoatAsync(int month, int thang, CancellationToken ct);
    public Task<List<PhanCongChongCheoDto>> GetPhanCongChongCheoAsync(long kyChamCongId, CancellationToken ct);
    public Task<List<DoiSoatRuleDto>> GetRulesAsync(bool? kichHoat, CancellationToken ct);
    public Task<DoiSoatPage<DoiSoatRunDto>> GetRunsAsync(DoiSoatRunFilter input, CancellationToken ct);
    public Task<DoiSoatRunDetail?> GetRunAsync(long id, CancellationToken ct);
    public Task<DoiSoatPage<DoiSoatIssueDto>> GetIssuesAsync(long id, DoiSoatIssueFilter input, CancellationToken ct);
    public Task<DoiSoatPage<DoiSoatExceptionDto>> GetExceptionsAsync(long id, DoiSoatPageInput input, CancellationToken ct);
    public Task<DoiSoatPage<DoiSoatAuditDto>> GetHistoryAsync(long id, DoiSoatPageInput input, CancellationToken ct);
}
