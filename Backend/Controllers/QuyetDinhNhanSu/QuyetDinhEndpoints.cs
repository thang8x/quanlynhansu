using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.QuyetDinhNhanSu;
using HrmsApi.Services.QuyetDinhNhanSu;
namespace HrmsApi.Controllers.QuyetDinhNhanSu;

[ExtendObjectType(typeof(RootQueries))]
public class QuyetDinhQueries
{
    [Authorize(Policy = "QDNS_VIEW")]
    public Task<ActionResults<List<QuyetDinhSalaryDto>>> LuongNhanVienQuyetDinh(string maNhanVien, [Service] QuyetDinhService service, [GraphQLType(typeof(DateType))] DateTime? ngayHieuLuc = null) => service.SalarySnapshotAsync(maNhanVien, ngayHieuLuc);

    [Authorize(Policy = "QDNS_VIEW")]
    public Task<ActionResults<QuyetDinhPage>> DanhSachQuyetDinhNhanSu([Service] QuyetDinhService service, string? keyword = null, string? trangThai = null, int pageIndex = 1, int pageSize = 20) => service.ListAsync(keyword, trangThai, pageIndex, pageSize);
    [Authorize(Policy = "QDNS_VIEW")]
    public Task<ActionResults<QuyetDinhDto>> ThongTinQuyetDinhNhanSu([GraphQLType(typeof(IdType))] long id, [Service] QuyetDinhService service) => service.GetAsync(id);
    [Authorize(Policy = "QDNS_VIEW")]
    public Task<ActionResults<List<HrmsApi.Repositories.QuyetDinhNhanSu.DecisionSalaryComponent>>> DanhMucThanhPhanLuongQuyetDinh([Service] QuyetDinhService service) => service.SalaryComponentsAsync();
}
[ExtendObjectType(typeof(RootMutations))]
public class QuyetDinhMutations
{
    [Authorize(Policy = "QDNS_MANAGE")]
    public Task<ActionResults<QuyetDinhDto>> TaoQuyetDinhNhanSu(QuyetDinhSaveInput input, [Service] QuyetDinhService service) => service.SaveAsync(input);
    [Authorize(Policy = "QDNS_MANAGE")]
    public Task<ActionResults<QuyetDinhDto>> CapNhatQuyetDinhNhanSu(QuyetDinhUpdateInput input, [Service] QuyetDinhService service) => service.SaveAsync(input);
    [Authorize(Policy = "QDNS_MANAGE")]
    public Task<ActionResults<QuyetDinhDto>> HuyQuyetDinhNhanSu(QuyetDinhStatusInput input, [Service] QuyetDinhService service) => service.ChangeStatusAsync(input, true);
    [Authorize(Policy = "QDNS_STATUS")]
    public Task<ActionResults<QuyetDinhDto>> CapNhatTrangThaiQuyetDinhNhanSu(QuyetDinhStatusInput input, [Service] QuyetDinhService service) => service.ChangeStatusAsync(input);
}
