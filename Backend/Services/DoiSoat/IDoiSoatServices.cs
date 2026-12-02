using HrmsApi.Dto;
using HrmsApi.Dto.DoiSoat;

namespace HrmsApi.Services.DoiSoat;

public interface IDoiSoatServices
{
    public Task<ActionResults<TaoKyDoiSoatCongResult>> TaoKyDoiSoatCongAsync(string maBoPhan, int thang, int nam, CancellationToken ct);
    public Task<ActionResults<KiemTraCongRunResult>> KiemTraCongTheoKyAsync(long kyChamCongId,
        string maTinhTrangNghiPhepDuyet, string? trangThaiKyBiChan, bool choPhepDuLieuCu, CancellationToken ct);
    public Task<ActionResults<KiemTraChotCongDto>> GetKiemTraChotCongAsync(long kyChamCongId, CancellationToken ct);
    public Task<ActionResults<KiemTraCongResult>> GetKetQuaKiemTraCongAsync(long kyChamCongId, DoiSoatPageInput input, CancellationToken ct);
    public Task<DuLieuChuanBiDoiSoat> GetDuLieuChuanBiDoiSoatAsync(int month, int thang, CancellationToken ct);
    public Task<ActionResults<List<PhanCongChongCheoDto>>> GetPhanCongChongCheoAsync(long kyChamCongId, CancellationToken ct);
    public Task<ActionResults<List<DoiSoatRuleDto>>> GetRulesAsync(bool? kichHoat, CancellationToken ct);
    public Task<ActionResults<DoiSoatPage<DoiSoatRunDto>>> GetRunsAsync(DoiSoatRunFilter input, CancellationToken ct);
    public Task<ActionResults<DoiSoatRunDetail>> GetRunAsync(long id, CancellationToken ct);
    public Task<ActionResults<DoiSoatPage<DoiSoatIssueDto>>> GetIssuesAsync(long id, DoiSoatIssueFilter input, CancellationToken ct);
    public Task<ActionResults<DoiSoatPage<DoiSoatExceptionDto>>> GetExceptionsAsync(long id, DoiSoatPageInput input, CancellationToken ct);
    public Task<ActionResults<DoiSoatPage<DoiSoatAuditDto>>> GetHistoryAsync(long id, DoiSoatPageInput input, CancellationToken ct);
}
