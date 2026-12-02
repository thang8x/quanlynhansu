using HrmsApi.Dto.TinhChamCong;

namespace HrmsApi.Repositories.TinhChamCong;

public interface ITinhChamCongData
{
    Task<TinhChamCongResultDto> TinhNgayAsync(TinhChamCongNgayInput input, CancellationToken cancellationToken = default);
    Task<TinhChamCongResultDto> TinhHangLoatAsync(TinhChamCongHangLoatInput input, CancellationToken cancellationToken = default);
    Task<TinhChamCongResultDto> ChamCongThangAsync(ChamCongThangInput input, string nguoiThucHien,
        CancellationToken cancellationToken = default);
}
