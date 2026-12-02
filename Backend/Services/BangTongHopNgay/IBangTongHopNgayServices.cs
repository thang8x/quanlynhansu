using HrmsApi.Dto;
using HrmsApi.Dto.BangTongHopNgay;

namespace HrmsApi.Services.BangTongHopNgay;

public interface IBangTongHopNgayServices
{
    Task<ActionResults<List<BangTongHopNgayDto>>> GetListAsync(
        int? thang = null, int? nam = null, string? maBoPhan = null, string? maNhanVien = null);
}
