using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.TinhChamCong;
using HrmsApi.Repositories.TinhChamCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.TinhChamCong;

public sealed class TinhChamCongServices(ITinhChamCongData data, IHttpContextAccessor context,
    ILogger<TinhChamCongServices> logger) : ITinhChamCongServices
{
    private async Task<ActionResults<TinhChamCongResultDto>> Execute(
        Func<string, Task<TinhChamCongResultDto>> action, CancellationToken cancellationToken)
    {
        try
        {
            var actor = context.RequireCurrentUserName(TinhChamCongConstants.Forbidden, KyChamCongConstants.ActorMaxLength);
            Require(context.HttpContext!.User.IsInRole(PermissionConstants.POLICY_ADMIN)
                || context.HttpContext.User.IsInRole(PermissionConstants.POLICY_HR_STAFF), TinhChamCongConstants.Forbidden);
            cancellationToken.ThrowIfCancellationRequested();
            var output = await action(actor);
            // A nonzero procedure result is part of the normal GraphQL payload.
            return new() { IsResults = output.Result == 0, Message = output.Msg, Data = output };
        }
        catch (BusinessException ex) { return Failure<TinhChamCongResultDto>(ex.Message); }
        catch (OperationCanceledException) { return Failure<TinhChamCongResultDto>(ErrorMessagesCode.System.RequestTimeout); }
        catch (SqlException ex) when (ex.Number == -2)
        {
            logger.LogWarning(ex, "Attendance calculation timed out.");
            return Failure<TinhChamCongResultDto>(ErrorMessagesCode.System.RequestTimeout);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Attendance calculation failed.");
            return Failure<TinhChamCongResultDto>(ErrorMessagesCode.Common.InternalError);
        }
    }


    private static void ValidateOptions(TinhChamCongOptionsInput input) =>
        Require(!input.PreviewOnly && !input.Debug && input.SoPhutChoPhepTruoc == 0 && input.SoPhutChoPhepSau == 0,
            "Procedure chấm công mới không hỗ trợ chạy thử, debug hoặc tùy chỉnh phút dung sai.");

    public Task<ActionResults<TinhChamCongResultDto>> TinhNgayAsync(TinhChamCongNgayInput input,
        CancellationToken cancellationToken = default) =>
        Execute(_ =>
        {
            Require(input is not null && input.KyChamCongId > 0 && input.NgayChamCong.Date != default, ErrorMessagesCode.Common.InvalidInput);
            // The legacy GraphQL name is retained. The new procedure calculates the whole day.
            Require(string.IsNullOrWhiteSpace(input!.MaNhanVien),
                "Chấm công ngày áp dụng cho toàn bộ nhân viên. Bỏ mã nhân viên trước khi chạy.");
            ValidateOptions(input);
            return data.TinhNgayAsync(input, cancellationToken);
        }, cancellationToken);

    public Task<ActionResults<TinhChamCongResultDto>> TinhHangLoatAsync(TinhChamCongHangLoatInput input,
        CancellationToken cancellationToken = default) =>
        Execute(_ =>
        {
            Require(input is not null && input.KyChamCongId > 0, ErrorMessagesCode.Common.InvalidInput);
            Require(string.IsNullOrWhiteSpace(input!.MaBoPhan),
                "Chấm công toàn kỳ áp dụng cho tất cả bộ phận. Bỏ mã bộ phận trước khi chạy.");
            ValidateOptions(input);
            return data.TinhHangLoatAsync(input, cancellationToken);
        }, cancellationToken);

    public Task<ActionResults<TinhChamCongResultDto>> ChamCongThangAsync(ChamCongThangInput input,
        CancellationToken cancellationToken = default) =>
        Execute(actor =>
        {
            Require(input is not null, ErrorMessagesCode.Common.InvalidInput);
            //var validPeriod = input!.KyChamCongId is > 0 && input.Thang == 0 && input.Nam == 0;
            //var validMonth = input.KyChamCongId is null
            //    && input.Thang is >= KyChamCongConstants.MinMonth and <= KyChamCongConstants.MaxMonth
            //   && input.Nam is >= KyChamCongConstants.MinYear and <= KyChamCongConstants.MaxYear;
            // Require(!validPeriod || validMonth, ErrorMessagesCode.Common.InvalidInput);
            var employee = input.MaNhanVien?.Trim();
            var approval = input.GiaTriDaDuyet?.Trim();
            Require((employee is null || ValidCode(employee, 6))
                && (approval is null || approval.Length is > 0 and <= 20), ErrorMessagesCode.Common.InvalidInput);

            // The actor comes from the authenticated account for the procedure's audit fields.
            return data.ChamCongThangAsync(new()
            {
                KyChamCongId = input.KyChamCongId,
                Thang = input.Thang,
                Nam = input.Nam,
                MaNhanVien = employee,
                GiaTriDaDuyet = approval
            }, actor, cancellationToken);
        }, cancellationToken);
}
