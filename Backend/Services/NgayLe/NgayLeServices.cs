using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.NgayLe;
using HrmsApi.Repositories.NgayLe;
using Microsoft.Data.SqlClient;
using static HrmsApi.Common.ServiceValidation;
using static HrmsApi.Common.ServiceResults;
namespace HrmsApi.Services.NgayLe;

public sealed class NgayLeServices(INgayLeData data, IHttpContextAccessor context, ILogger<NgayLeServices> logger, TimeProvider? timeProvider=null) : INgayLeServices
{
    private async Task<ActionResults<T>> Execute<T>(Func<Task<T>> action)
    {
        try { return Success(await action()); }
        catch (BusinessException ex) { return Failure<T>(ex.Message); }
        catch (SqlException ex) when (ex.Number == SqlErrorNumbers.ReferenceConstraint) { return Failure<T>(ErrorMessagesCode.Common.ReferenceConflict); }
        catch (Exception ex) { logger.LogError(ex,"NgayLe operation failed");return Failure<T>(ErrorMessagesCode.Common.InternalError); }
    }
    public Task<ActionResults<List<NgayLeDto>>> GetListAsync(short? nam, string? loaiNgayLe, bool? trangThai, string? keyword) => Execute(async () =>
    {
        loaiNgayLe=string.IsNullOrWhiteSpace(loaiNgayLe)?null:loaiNgayLe.Trim();
        keyword=string.IsNullOrWhiteSpace(keyword)?null:keyword.Trim();
        Require((nam == null || nam is >=1 and <=9999) && (loaiNgayLe == null || ValidCode(loaiNgayLe,1))
            && (keyword?.Length ?? 0)<=150,ErrorMessagesCode.Common.InvalidInput);
        return await data.GetListAsync(nam,loaiNgayLe,trangThai,keyword);
    });
    public Task<ActionResults<NgayLeDto>> GetDetailAsync(long id) => Execute(async () =>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);
        return await data.GetDetailAsync(id) ?? throw new BusinessException(NgayLeConstants.NotFound);
    });
    public Task<ActionResults<NgayLeDto>> CreateAsync(NgayLeInput input) => Save(null,input);
    public Task<ActionResults<NgayLeDto>> UpdateAsync(long id, NgayLeInput input) => Save(id,input);
    private Task<ActionResults<NgayLeDto>> Save(long? id, NgayLeInput input) => Execute(async () =>
    {
        Require(!id.HasValue || id>0,ErrorMessagesCode.Common.InvalidInput);
        Require(input != null,ErrorMessagesCode.Common.InvalidInput);
        var normalized=new NgayLeInput { TenNgayLe=input!.TenNgayLe?.Trim() ?? "",TuNgay=input.TuNgay.Date,DenNgay=input.DenNgay.Date,
            Nam=input.Nam,LoaiNgayLe=input.LoaiNgayLe?.Trim() ?? "",GhiChu=string.IsNullOrWhiteSpace(input.GhiChu)?null:input.GhiChu.Trim(),TrangThai=input.TrangThai };
        Require(normalized.TenNgayLe.Length is >0 and <=150 && normalized.Nam is >=1 and <=9999
            && ValidCode(normalized.LoaiNgayLe,1) && (normalized.GhiChu?.Length ?? 0)<=500,ErrorMessagesCode.Common.InvalidInput);
        Require(normalized.TuNgay != default && normalized.DenNgay>=normalized.TuNgay,NgayLeConstants.InvalidDateRange);
        var user=context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser,50);
        var now=TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),"Asia/Ho_Chi_Minh").DateTime;
        return await data.SaveAsync(id,normalized,user,now) ?? throw new BusinessException(NgayLeConstants.NotFound);
    });
    public Task<ActionResults<bool>> DeleteAsync(long id) => Execute(async () =>
    {
        Require(id>0,ErrorMessagesCode.Common.InvalidInput);
        context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser,50);
        Require(await data.DeleteAsync(id)==1,NgayLeConstants.NotFound);
        return true;
    });
}
