using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public sealed partial class XepCaServices
{
    public async Task<ActionResults<List<BaoCaoTongHopLogChamCongThangDto>>> GetBaoCaoTongHopLogChamCongThangAsync(
        int thang, int nam, string? maBoPhan, CancellationToken cancellationToken)
    {
        try
        {
            Require(nam is >= 2000 and <= 2100 && thang is >= 1 and <= 12, ErrorMessagesCode.XepCa.InvalidMonth);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            maBoPhan = DepartmentFilter(maBoPhan);

            // Bảng ngày log là dữ liệu báo cáo, còn lọc phòng ban vẫn do procedure áp dụng.
            return new()
            {
                Data = await data.GetBaoCaoTongHopLogChamCongThangAsync(thang, nam, maBoPhan, cancellationToken)
            };
        }
        catch (BusinessException ex)
        {
            return new() { IsResults = false, Message = ex.Message };
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            return new() { IsResults = false, Message = ErrorMessagesCode.System.RequestTimeout };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa monthly attendance log report failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.XepCa.InternalError };
        }
    }

    public async Task<ActionResults<BaoCaoCaLamViecThangDto>> GetBaoCaoCaLamViecThangAsync(int nam, int thang, string? maBoPhan, string? maNhanVien)
    {
        try
        {
            Require(nam is >= 2000 and <= 2100 && thang is >= 1 and <= 12, ErrorMessagesCode.XepCa.InvalidMonth);
            context.RequireCurrentUserName(ErrorMessagesCode.XepCa.Forbidden, 50);
            maBoPhan = Clean(maBoPhan);
            maNhanVien = Clean(maNhanVien);
            Require((maBoPhan == null || ValidCode(maBoPhan, 2))
                && (maNhanVien == null || ValidCode(maNhanVien, 6)), ErrorMessagesCode.XepCa.InvalidInput);
            return new()
            {
                Data = await data.GetBaoCaoCaLamViecThangAsync(nam, thang, maBoPhan, maNhanVien)
            };
        }
        catch (BusinessException ex)
        {
            return new()
            {
                IsResults = false,
                Message = ex.Message
            };
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "XepCa operation failed");
            return new()
            {
                IsResults = false,
                Message = ErrorMessagesCode.XepCa.InternalError
            };
        }
    }
}
