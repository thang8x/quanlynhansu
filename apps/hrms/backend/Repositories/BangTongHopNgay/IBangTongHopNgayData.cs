using HrmsApi.Dto.BangTongHopNgay;

namespace HrmsApi.Repositories.BangTongHopNgay;

public interface IBangTongHopNgayData
{
    Task<List<BangTongHopNgayDto>> GetListAsync(int thang, int nam, string? maBoPhan, string? maNhanVien);
}
