using HrmsApi.Dto.NgayLe;

namespace HrmsApi.Repositories.BangTongHopNgay;

public interface IBangChamCongExcelData
{
    Task<List<NgayLeDto>> GetNgayLeAsync(DateTime tuNgay, DateTime denNgay);
}
