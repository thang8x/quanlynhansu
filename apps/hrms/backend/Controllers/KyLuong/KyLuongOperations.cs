using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.KyLuong;
using HrmsApi.Services.KyLuong;

namespace HrmsApi.Controllers.KyLuong;

[ExtendObjectType(typeof(RootQueries))]
public sealed class KyLuongQueries
{
    /// <summary>Tra theo ID hoặc tháng/năm. Chưa tạo kỳ trả data null để giao diện mở form tạo mới.</summary>
    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto?>> ThongTinKyLuong([Service] KyLuongService service,
        CancellationToken cancellationToken, long? id = null, short? nam = null, byte? thang = null) =>
        service.GetAsync(id, nam, thang, cancellationToken);
}

[ExtendObjectType(typeof(RootMutations))]
public sealed class KyLuongMutations
{
    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> CreateKyLuong(KyLuongInput input, [Service] KyLuongService service,
        CancellationToken cancellationToken) => service.SaveAsync(null, input, cancellationToken);

    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> UpdateKyLuong(long id, KyLuongInput input, [Service] KyLuongService service,
        CancellationToken cancellationToken) => service.SaveAsync(id, input, cancellationToken);

    /// <summary>API chung và các thao tác riêng đều áp dụng cùng thứ tự trạng thái.</summary>
    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> UpdateTrangThaiKyLuong(long id, string tinhTrang,
        [Service] KyLuongService service, CancellationToken cancellationToken) =>
        service.ChangeStatusAsync(id, tinhTrang, cancellationToken);

    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> ChotLuong(long id, [Service] KyLuongService service,
        CancellationToken cancellationToken) => service.ChangeStatusAsync(id, "LOCK", cancellationToken);

    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> DuyetLuong(long id, [Service] KyLuongService service,
        CancellationToken cancellationToken) => service.ChangeStatusAsync(id, "ACCEPT", cancellationToken);

    [Authorize(Roles = new[] { "0", "1", "2", "3" })]
    public Task<ActionResults<KyLuongDto>> ChuyenLuong(long id, [Service] KyLuongService service,
        CancellationToken cancellationToken) => service.ChangeStatusAsync(id, "COMPLETE", cancellationToken);
}
