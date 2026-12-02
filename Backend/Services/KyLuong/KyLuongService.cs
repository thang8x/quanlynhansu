using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.KyLuong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyLuong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.KyLuong;

public sealed class KyLuongService(KyLuongData data, IUnitOfWorks uow, IHttpContextAccessor context,
    ILogger<KyLuongService> logger, TimeProvider? timeProvider = null)
{
    private static readonly string[] Statuses = ["TAO_MOI", "RUNNING", "LOCK", "ACCEPT", "COMPLETE"];

    private DateTime Now() => TimeZoneInfo.ConvertTimeBySystemTimeZoneId(
        (timeProvider ?? TimeProvider.System).GetUtcNow(), KyChamCongConstants.BusinessTimeZone).DateTime;

    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try
        {
            context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, 100);
            Require(new[] { "0", "1", "2", "3" }.Any(role => context.HttpContext!.User.IsInRole(role)),
                "Bạn không có quyền quản lý kỳ lương.");
            return Success(await action());
        }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (OperationCanceledException) { return Failure<T>(ErrorMessagesCode.System.RequestTimeout); }
        catch (SqlException ex) when (ex.Number is 2601 or 2627)
        {
            return Failure<T>("Tháng lương hoặc kỳ chấm công đã được sử dụng cho một kỳ lương khác.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "KyLuong request failed.");
            return Failure<T>(ErrorMessagesCode.Common.InternalError);
        }
    }

    public Task<ActionResults<KyLuongDto?>> GetAsync(long? id, short? nam, byte? thang, CancellationToken ct) =>
        Execute(async () =>
        {
            Require((id is > 0 && nam is null && thang is null)
                || (id is null && nam is >= 1 and <= 9999 && thang is >= 1 and <= 12),
                ErrorMessagesCode.Common.InvalidInput);
            return await data.GetAsync(id, nam, thang, ct);
        });

    public Task<ActionResults<KyLuongDto>> SaveAsync(long? id, KyLuongInput input, CancellationToken ct) =>
        Execute(async () =>
        {
            var currency = input.TienTe?.Trim().ToUpperInvariant();
            Require(id is null or > 0 && input.Nam is >= 1 and <= 9999 && input.Thang is >= 1 and <= 12
                && input.KyChamCongId > 0 && currency is { Length: 3 } && currency.All(c => c is >= 'A' and <= 'Z'),
                ErrorMessagesCode.Common.InvalidInput);
            return await uow.TransactionAsync(async () =>
            {
                ct.ThrowIfCancellationRequested();
                // Giữ khóa đọc kỳ công để tránh liên kết sang kỳ vừa bị xóa.
                Require(await data.AttendancePeriodExistsAsync(input.KyChamCongId, uow, ct), "Không tìm thấy kỳ chấm công.");
                var now = Now();
                var row = id.HasValue
                    ? await data.GetAsync(id, null, null, ct, uow) ?? throw new BusinessException("Không tìm thấy kỳ lương.")
                    : new KyLuongDto
                    {
                        TinhTrang = "TAO_MOI", LanTinhLuongThu = 0, CreatedAt = now,
                        CreatedBy = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, 100),
                        // SQL bắt buộc có ngày. Số lần bằng 0 cho biết kỳ chưa bắt đầu tính lương.
                        NgayTinhLuongGanNhat = now
                    };
                Require(row.TinhTrang == "TAO_MOI", "Chỉ được sửa thông tin kỳ lương ở trạng thái TAO_MOI.");
                row.Nam = input.Nam;
                row.Thang = input.Thang;
                row.KyChamCongId = input.KyChamCongId;
                row.TienTe = currency!;
                return await data.SaveAsync(row, !id.HasValue, "TAO_MOI", uow, ct)
                    ?? throw new BusinessException("Kỳ lương vừa thay đổi. Vui lòng tải lại.");
            });
        });

    public Task<ActionResults<KyLuongDto>> ChangeStatusAsync(long id, string tinhTrang, CancellationToken ct) =>
        Execute(async () =>
        {
            Require(id > 0 && Statuses.Contains(tinhTrang), ErrorMessagesCode.Common.InvalidInput);
            return await uow.TransactionAsync(async () =>
            {
                var row = await data.GetAsync(id, null, null, ct, uow)
                    ?? throw new BusinessException("Không tìm thấy kỳ lương.");
                // Gửi lại cùng trạng thái giữ nguyên ngày nghiệp vụ và số lần tính.
                if (row.TinhTrang == tinhTrang) return row;
                var current = Array.IndexOf(Statuses, row.TinhTrang);
                Require(current >= 0 && current + 1 == Array.IndexOf(Statuses, tinhTrang),
                    "Trạng thái chỉ được chuyển theo thứ tự TAO_MOI → RUNNING → LOCK → ACCEPT → COMPLETE.");
                var expected = row.TinhTrang;
                var now = Now();
                switch (tinhTrang)
                {
                    case "RUNNING":
                        row.LanTinhLuongThu = checked(row.LanTinhLuongThu + 1);
                        row.NgayTinhLuongGanNhat = now;
                        break;
                    case "LOCK":
                        row.NgayChotLuong = now.Date;
                        row.NguoiChotLuong = context.RequireCurrentUserName("Mã người chốt vượt giới hạn 20 ký tự.", 20);
                        break;
                    case "ACCEPT": row.NgayDuyetLuong = now.Date; break;
                    case "COMPLETE": row.NgayChuyenLuong = now; break;
                }
                row.TinhTrang = tinhTrang;
                return await data.SaveAsync(row, false, expected, uow, ct)
                    ?? throw new BusinessException("Kỳ lương vừa thay đổi. Vui lòng tải lại.");
            });
        });
}
