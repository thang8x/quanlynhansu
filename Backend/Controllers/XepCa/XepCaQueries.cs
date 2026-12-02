using HotChocolate.Authorization;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using HrmsApi.Services.XepCa;

namespace HrmsApi.Controllers.XepCa;

[ExtendObjectType(typeof(RootQueries))]
public sealed class XepCaQueries
{
    [Authorize]
    public Task<ActionResults<CaLamViecDonNghiPhepDto>> CaLamViecDonNghiPhep(
        string maNhanVien, [GraphQLType(typeof(NonNullType<DateType>))] DateTime ngay,
        [Service] IXepCaServices service) => service.GetCaLamViecDonNghiPhepAsync(maNhanVien, ngay);

    [Authorize]
    public Task<ActionResults<List<LeaveHistoryDto>>> LeaveHistory(
        DateTime tuNgay, DateTime denNgay, [Service] IXepCaServices service,
        string? maBoPhan = null, string? maNhanVien = null)
    {
        return service.GetLeaveHistoryAsync(tuNgay, denNgay, maBoPhan, maNhanVien);
    }

    [Authorize]
    public Task<ActionResults<BaoCaoCaLamViecThangDto>> BaoCaoCaLamViecThang(
        int nam, int thang, [Service] IXepCaServices service,
        string? maBoPhan = null, string? maNhanVien = null)
    {
        return service.GetBaoCaoCaLamViecThangAsync(nam, thang, maBoPhan, maNhanVien);
    }

    [Authorize]
    public Task<ActionResults<List<BaoCaoTongHopLogChamCongThangDto>>> BaoCaoTongHopLogChamCongThang(
        int thang, int nam, [Service] IXepCaServices service, CancellationToken cancellationToken,
        string? maBoPhan = null)
    {
        return service.GetBaoCaoTongHopLogChamCongThangAsync(thang, nam, maBoPhan, cancellationToken);
    }

    [Authorize]
    public Task<ActionResults<List<CaLamViecDto>>> CaLamViec(
        [Service] IXepCaServices service, string? maBoPhan = null,
        string? loaiHinhLamViec = null, bool? isActive = true, string? maCa = null)
    {
        return service.GetCaLamViecAsync(maBoPhan, loaiHinhLamViec, isActive, maCa);
    }

    [Authorize]
    public Task<ActionResults<List<PhanCongCaDto>>> PhanCongCa(
        DateOnly tuNgay, DateOnly denNgay, [Service] IXepCaServices service,
        string? maBoPhan = null, string? maNhanVien = null, string? trangThai = null)
    {
        return service.GetPhanCongCaAsync(tuNgay, denNgay, maBoPhan, maNhanVien, trangThai);
    }

    [Authorize]
    public Task<ActionResults<List<PhanCongCaDto>>> LoadDanhSachNgay(
        String selectedNgay, [Service] IXepCaServices service,
        string? maBoPhan = null)
    {
        return service.GetDanhSachCaTheoNgayAsync(selectedNgay, maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<List<PhanCongCaDto>>> PhanCongCaTheoTuan(
        DateTime ngayBatDauTuan, [Service] IXepCaServices service, string? maBoPhan = null)
    {
        return service.GetPhanCongCaTheoTuanAsync(DateOnly.FromDateTime(ngayBatDauTuan), maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<List<PhanCongCaDto>>> PhanCongCaTheoThang(
        int nam, int thang, [Service] IXepCaServices service, string? maBoPhan = null)
    {
        return service.GetPhanCongCaTheoThangAsync(nam, thang, maBoPhan);
    }

    [Authorize]
    public Task<ActionResults<List<LichLamViecMauDto>>> LichLamViecMau([Service] IXepCaServices service,
            string? maMau = null, string? maBoPhan = null, bool? isActive = true)
    {
        return service.GetLichLamViecMauAsync(maMau, maBoPhan, isActive);
    }

    [Authorize]
    public Task<ActionResults<List<YeuCauDoiCaDto>>> YeuCauDoiCa(DateTime tuNgay, DateTime denNgay,
            [Service] IXepCaServices service, string? trangThai = null)
    {
        return service.GetYeuCauDoiCaAsync(tuNgay, denNgay, trangThai);
    }

    [Authorize]
    public Task<ActionResults<List<NhanVienXepCaDto>>> NhanVienXepCa([Service] IXepCaServices service,
            string? maBoPhan = null, string? maNhanVien = null, string? keyword = null, string? loaiHinhLamViec = null, bool? isActive = true)
    {
        return service.GetNhanVienXepCaAsync(maBoPhan, maNhanVien, keyword, loaiHinhLamViec, isActive);
    }

    [Authorize]
    public Task<ActionResults<List<NhanVienChuaXepCaDto>>> NhanVienChuaXepCa(
        DateTime tuNgay, DateTime denNgay, [Service] IXepCaServices service,
        string? maBoPhan = null, string? keyword = null)
    {
        return service.GetNhanVienChuaXepCaAsync(tuNgay, denNgay, maBoPhan, keyword);
    }
}
