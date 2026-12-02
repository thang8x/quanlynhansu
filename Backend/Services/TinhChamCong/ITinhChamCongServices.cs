using HrmsApi.Dto;
using HrmsApi.Dto.TinhChamCong;

namespace HrmsApi.Services.TinhChamCong;

public interface ITinhChamCongServices
{
    Task<ActionResults<TinhChamCongResultDto>> TinhNgayAsync(TinhChamCongNgayInput input, CancellationToken cancellationToken = default);
    Task<ActionResults<TinhChamCongResultDto>> TinhHangLoatAsync(TinhChamCongHangLoatInput input, CancellationToken cancellationToken = default);
    Task<ActionResults<TinhChamCongResultDto>> ChamCongThangAsync(ChamCongThangInput input, CancellationToken cancellationToken = default);
}
