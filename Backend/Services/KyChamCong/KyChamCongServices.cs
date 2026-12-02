using System.Globalization;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.KyChamCong;
using HrmsApi.Repositories;
using HrmsApi.Repositories.KyChamCong;
using HrmsApi.Repositories.DoiSoatCong;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceValidation;
using static HrmsApi.Common.ServiceResults;
using K = HrmsApi.Constants.KyChamCongConstants;
namespace HrmsApi.Services.KyChamCong;

public sealed class KyChamCongServices(IKyChamCongData data, IUnitOfWorks uow, IHttpContextAccessor context,
    ILogger<KyChamCongServices> logger, IDoiSoatCongData attendanceCheck, TimeProvider? timeProvider=null) : IKyChamCongServices
{
    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try { context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser,K.ActorMaxLength);return Success(await action()); }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (SqlException ex) when (ex.Number is SqlErrorNumbers.DuplicateIndex or SqlErrorNumbers.DuplicateConstraint) { return Failure<T>(K.Duplicate); }
        catch (SqlException ex) when (ex.Number==SqlErrorNumbers.ReferenceConstraint) { return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict); }
        catch (SqlException ex) when (ex.Number==SqlErrorNumbers.Deadlock) { return Failure<T>(K.UpdateConflict); }
        catch (Exception ex) { logger.LogError(ex,"KyChamCong operation failed");return Failure<T>(ErrorMessagesCode.Common.InternalError); }
    }
    private string Actor()
    {
        var user=context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser,K.ActorMaxLength);
        Require(user.All(c=>c is >= K.MinActorCharacter and <= K.MaxActorCharacter),ErrorMessagesCode.Common.InvalidCurrentUser);
        return user;
    }
    private DateTime Now()
    {
        var now=TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),K.BusinessTimeZone).DateTime;
        return new DateTime(now.Ticks-now.Ticks%TimeSpan.TicksPerSecond,DateTimeKind.Unspecified);
    }
    private static void ValidStatus(string status) => Require(status is K.Open or K.Closed or K.Locked,K.InvalidStatus);
    private static KyChamCongDto Normalize(KyChamCongInput input)
    {
        Require(input!=null,ErrorMessagesCode.Common.InvalidInput);
        Require(input!.Nam is >=K.MinYear and <=K.MaxYear && input.Thang is >=K.MinMonth and <=K.MaxMonth && (input.GhiChu?.Trim().Length ?? 0)<=K.NoteMaxLength,ErrorMessagesCode.Common.InvalidInput);
        Require(input.TuNgay.Date!=default && input.DenNgay.Date>=input.TuNgay.Date,K.InvalidDateRange);
        return new() { Nam=input.Nam,Thang=input.Thang,MaKy=string.Format(CultureInfo.InvariantCulture,K.PeriodCodeFormat,input.Nam,input.Thang),
            TuNgay=input.TuNgay.Date,DenNgay=input.DenNgay.Date,GhiChu=string.IsNullOrWhiteSpace(input.GhiChu)?null:input.GhiChu.Trim() };
    }
    private async Task<KyChamCongDto> Load(long id)
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);
        var row=await data.GetDetailAsync(id,uow) ?? throw new BusinessException(K.NotFound);
        ValidStatus(row.TrangThai);return row;
    }
    public Task<ActionResults<List<KyChamCongDto>>> GetListAsync(short? nam,byte? thang,string? trangThai) => Execute(async()=>
    {
        Require((nam==null || nam is >=K.MinYear and <=K.MaxYear) && (thang==null || thang is >=K.MinMonth and <=K.MaxMonth),ErrorMessagesCode.Common.InvalidInput);
        trangThai=string.IsNullOrWhiteSpace(trangThai)?null:trangThai.Trim();if(trangThai!=null)ValidStatus(trangThai);
        return await data.GetListAsync(nam,thang,trangThai);
    });
    public Task<ActionResults<KyChamCongDto>> GetDetailAsync(long id) => Execute(async()=>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);
        return await data.GetDetailAsync(id) ?? throw new BusinessException(K.NotFound);
    });
    public Task<ActionResults<KyChamCongDto>> CreateAsync(KyChamCongInput input) => Execute(async()=>
    {
        var row=Normalize(input);var user=Actor();row.TrangThai=K.Open;row.CreatedAt=Now();row.CreatedBy=user;
        return await uow.TransactionAsync(async()=>
        {
            Require(!await data.ExistsAsync(row.MaKy,row.Nam,row.Thang,null,uow),K.Duplicate);
            bool boundaryReady;
            try
            {
                var tuThang = new DateTime(row.Nam,row.Thang,K.FirstDayOfMonth);
                var denThang = tuThang.AddMonths(K.BoundaryMonthOffset);
                boundaryReady = await data.EnsureMonthBoundariesAsync(tuThang,denThang,uow);
            }
            catch (Exception ex)
            {
                logger.LogError(ex,"Month boundary procedure failed");
                throw new BusinessException(K.BoundaryMonthsFailed);
            }
            Require(boundaryReady,K.BoundaryMonthsFailed);
            return await data.InsertAsync(row,uow) ?? throw new BusinessException(K.UpdateConflict);
        });
    });
    public Task<ActionResults<KyChamCongDto>> UpdateAsync(long id,KyChamCongInput input) => Execute(async()=>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);var changes=Normalize(input);var user=Actor();
        return await uow.TransactionAsync(async()=>
        {
            var row=await Load(id);Require(row.TrangThai==K.Open,K.NotEditable);
            Require(!await data.ExistsAsync(changes.MaKy,changes.Nam,changes.Thang,id,uow),K.Duplicate);
            row.MaKy=changes.MaKy;row.Nam=changes.Nam;row.Thang=changes.Thang;row.TuNgay=changes.TuNgay;row.DenNgay=changes.DenNgay;row.GhiChu=changes.GhiChu;
            row.UpdatedAt=Now();row.UpdatedBy=user;
            return await data.UpdateAsync(row,K.Open,uow) ?? throw new BusinessException(K.UpdateConflict);
        });
    });
    public Task<ActionResults<bool>> DeleteAsync(long id) => Execute(async()=>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);Actor();
        return await uow.TransactionAsync(async()=>
        {
            var row=await Load(id);Require(row.TrangThai==K.Open,K.NotEditable);
            Require(await data.DeleteAsync(id,K.Open,uow)==1,K.UpdateConflict);return true;
        });
    });
    public Task<ActionResults<KyChamCongDto>> ChotCongAsync(long id) => Transition(id,false);
    public Task<ActionResults<KyChamCongDto>> KhoaCongAsync(long id) => Transition(id,true);
    private Task<ActionResults<KyChamCongDto>> Transition(long id,bool locking) => Execute(async()=>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);var user=Actor();
        return await uow.TransactionAsync(async()=>
        {
            var row=await Load(id);Require(row.TrangThai!=K.Locked,K.AlreadyLocked);
            var expected=row.TrangThai;var now=Now();
            if(locking)
            {
                Require(expected==K.Closed,K.MustCloseFirst);
                row.TrangThai=K.Locked;row.NgayKhoa=now;row.NguoiKhoa=user;
            }
            else
            {
                Require(expected==K.Open,K.AlreadyClosed);
                // Kiểm tra lại dữ liệu và lưu kết quả trong cùng giao dịch cập nhật trạng thái kỳ.
                var check = await attendanceCheck.VerifyAndSaveCloseCheckAsync(id, user, uow);
                Require(check.Result == 1, check.Msg);
                row.TrangThai=K.Closed;row.NgayChot=now;row.NguoiChot=user;
            }
            row.UpdatedAt=now;row.UpdatedBy=user;
            return await data.UpdateAsync(row,expected,uow) ?? throw new BusinessException(K.UpdateConflict);
        });
    });
}
