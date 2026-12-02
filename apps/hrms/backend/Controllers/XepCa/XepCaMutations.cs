using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using HrmsApi.Services.XepCa;
namespace HrmsApi.Controllers.XepCa;

[ExtendObjectType(typeof(RootMutations))]
public sealed class XepCaMutations
{
    [Authorize]
    public Task<ActionResults<PhanCongCaManualResultDto>> PhanCongCaManual(
        List<PhanCongCaManualInput> danhSach, [Service] IXepCaServices service, CancellationToken cancellationToken) =>
        service.SavePhanCongCaManualAsync(danhSach, cancellationToken);

    [Authorize]
    public Task<ActionResults<YeuCauDoiCaDto>> DoiCa(long idCaYeuCauDoi, long idCaDuocDoi, [Service] IXepCaServices service, string? lyDoDoiCa = null, DateTime? expectedUpdatedAtA = null, DateTime? expectedUpdatedAtB = null)
    {
        return service.DoiCaAsync(idCaYeuCauDoi, idCaDuocDoi, lyDoDoiCa, expectedUpdatedAtA, expectedUpdatedAtB);
    }

    [Authorize]
    public Task<ActionResults<LichXoayCaResultDto>> CreateLichXoayCa(LichXoayCaInput input, [Service] IXepCaServices service)
    {
        return service.CreateLichXoayCaAsync(input);
    }

    [Authorize]
    public Task<ActionResults<NhanVienNghiPhepDto>> TaoNhanVienNghiPhep(NhanVienNghiPhepInput input, [Service] IXepCaServices service)
    {
        return service.CreateNhanVienNghiPhepAsync(input);
    }

    [Authorize]
    public Task<ActionResults<DuyetDonNghiPhepDto>> DuyetDonNghiPhep(
        DuyetDonNghiPhepInput input, [Service] IXepCaServices service) => service.DuyetDonNghiPhepAsync(input);

    [Authorize]
    public Task<ActionResults<CaLamViecDto>> CreateCaLamViec(CaLamViecInput input, [Service] IXepCaServices service)
    {
        return service.SaveCaLamViecAsync(input, true);
    }

    [Authorize]
    public Task<ActionResults<CaLamViecDto>> UpdateCaLamViec(CaLamViecInput input, [Service] IXepCaServices service)
    {
        return service.SaveCaLamViecAsync(input, false);
    }

    [Authorize]
    public Task<ActionResults<bool?>> DeleteCaLamViec(string maCa, [Service] IXepCaServices service)
    {
        return service.DeleteCaLamViecAsync(maCa);
    }

    [Authorize]
    public Task<ActionResults<bool?>> ConfirmPhanCongCa(long id, DateTime ngayLamViec, [Service] IXepCaServices service)
    {
        return service.ChangeScheduleStatusAsync(id, ngayLamViec, true);
    }

    [Authorize]
    public Task<ActionResults<bool?>> DeletePhanCongCa(long id, DateTime ngayLamViec, [Service] IXepCaServices service)
    {
        return service.ChangeScheduleStatusAsync(id, ngayLamViec, false);
    }

    [Authorize]
    public Task<ActionResults<int?>> LockPhanCongCa(LockPhanCongCaInput input, [Service] IXepCaServices service)
    {
        return service.LockPhanCongCaAsync(input);
    }

    [Authorize]
    public Task<ActionResults<int?>> DuyetPhanCongCaTheoTuan(
        DateTime ngayBatDauTuan, [Service] IXepCaServices service, string? maBoPhan = null)
    {
        return service.DuyetPhanCongCaTheoTuanAsync(DateOnly.FromDateTime(ngayBatDauTuan), maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<List<LichLamViecMauDto>>> CreateLichLamViecMau(LichLamViecMauInput input, [Service] IXepCaServices service)
    {
        return service.SaveLichLamViecMauAsync(input, true);
    }

    [Authorize]
    public Task<ActionResults<List<LichLamViecMauDto>>> UpdateLichLamViecMau(LichLamViecMauInput input, [Service] IXepCaServices service)
    {
        return service.SaveLichLamViecMauAsync(input, false);
    }

    [Authorize]
    public Task<ActionResults<bool?>> DeleteLichLamViecMau(string maMau, [Service] IXepCaServices service)
    {
        return service.DeleteLichLamViecMauAsync(maMau);
    }

    [Authorize]
    // Phase 1 history is written only by DoiCa; no pending approval workflow.
    [GraphQLIgnore]
    public Task<ActionResults<bool?>> RejectYeuCauDoiCa(long id, DateTime ngayLamViec, [Service] IXepCaServices service)
    {
        return service.ChangeSwapStatusAsync(id, ngayLamViec, true);
    }

    [Authorize]
    // Phase 1 history is written only by DoiCa; no pending approval workflow.
    [GraphQLIgnore]
    public Task<ActionResults<bool?>> CancelYeuCauDoiCa(long id, DateTime ngayLamViec, [Service] IXepCaServices service)
    {
        return service.ChangeSwapStatusAsync(id, ngayLamViec, false);
    }

    [Authorize]
    public Task<ActionResults<PhanCongCaDto>> CreatePhanCongCa(PhanCongCaInput input, [Service] IXepCaServices service)
    {
        return service.CreatePhanCongCaAsync(input);
    }

    [Authorize]
    public Task<ActionResults<PhanCongCaDto>> UpdatePhanCongCa(UpdatePhanCongCaInput input, [Service] IXepCaServices service)
    {
        return service.UpdatePhanCongCaAsync(input);
    }

    [Authorize]
    public Task<ActionResults<PhanCongHangLoatDto>> CreatePhanCongHangLoat(PhanCongHangLoatInput input, [Service] IXepCaServices service)
    {
        return service.CreatePhanCongHangLoatAsync(input);
    }

    [Authorize]
    public Task<ActionResults<PhanCongHangLoatDto>> CreateLichHanhChinh(int thang, int nam, [Service] IXepCaServices service)
    {
        return service.CreateLichHanhChinhAsync(thang, nam);
    }

    [Authorize]
    public Task<ActionResults<PhanCongHangLoatDto>> ApplyLichLamViecMau(ApDungMauLichInput input, [Service] IXepCaServices service)
    {
        return service.ApplyLichLamViecMauAsync(input);
    }

    [Authorize]
    // Phase 1 history is written only by DoiCa; no pending approval workflow.
    [GraphQLIgnore]
    public Task<ActionResults<bool?>> CreateYeuCauDoiCa(YeuCauDoiCaInput input, [Service] IXepCaServices service)
    {
        return service.CreateYeuCauDoiCaAsync(input);
    }

    [Authorize]
    // Phase 1 history is written only by DoiCa; no pending approval workflow.
    [GraphQLIgnore]
    public Task<ActionResults<YeuCauDoiCaDto>> ApproveYeuCauDoiCa(long id, DateTime ngayLamViec, [Service] IXepCaServices service)
    {
        return service.ApproveYeuCauDoiCaAsync(id, ngayLamViec);
    }
}




