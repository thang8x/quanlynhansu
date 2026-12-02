using HotChocolate.Authorization;
using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Services.HopDongLaoDong;

namespace HrmsApi.Controllers.HopDongLaoDong;

[ExtendObjectType(typeof(RootQueries))]
public class HopDongLaoDongQueries
{
    [Authorize(Policy = "HOPDONG_CREATE")]
    public Task<string> TaoSoHopDongLaoDong(string maLoaiHopDong,
        [GraphQLType(typeof(NonNullType<DateType>))] DateTime ngayKyHopDong,
        [Service] IHopDongLaoDongServices service)
    {
        return service.GenerateContractNumberAsync(maLoaiHopDong, ngayKyHopDong);
    }

    [Authorize(Policy = "HOPDONG_VIEW")]
    public Task<HopDongPage> DanhSachHopDong(DanhSachHopDongInput input, [Service] IHopDongLaoDongServices service)
    {
        return service.GetListAsync(input);
    }

    [Authorize(Policy = "HOPDONG_VIEW")]
    [GraphQLName("danhSachNhanVienHopDong")]
    [GraphQLDescription("Danh sách nhân viên có hợp đồng, phân trang tại CSDL; số lượng và hợp đồng hiện tại xét trên toàn bộ lịch sử.")]
    public Task<NhanVienHopDongPage> DanhSachNhanVienHopDong(DanhSachHopDongInput input,
        [Service] IHopDongLaoDongServices service) => service.GetEmployeeListAsync(input);

    [Authorize(Policy = "HOPDONG_VIEW")]
    public Task<HopDongPage> HopDongTheoNhanVien(string maNhanVien,
        [Service] IHopDongLaoDongServices service, int pageIndex = 1, int pageSize = 10)
        => service.GetEmployeeContractsAsync(maNhanVien, pageIndex, pageSize);

    [Authorize(Policy = "HOPDONG_VIEW")]
    [GraphQLName("thongKeHopDong")]
    [GraphQLDescription("Thống kê trực tiếp từ HopDongLaoDong: nhân viên, hợp đồng, đang hiệu lực và hết hạn trong 30 ngày.")]
    public Task<HopDongStatistics> ThongKeHopDong([Service] IHopDongLaoDongServices service)
        => service.GetStatisticsAsync();

    [Authorize(Policy = "HOPDONG_VIEW")]
    public Task<List<HopDongDto>> LichSuHopDongLaoDong(string maNhanVien, [Service] IHopDongLaoDongServices service)
    {
        return service.GetHistoryAsync(maNhanVien);
    }

    [Authorize(Policy = "HOPDONG_VIEW")]
    public Task<HopDongDetailDto> ThongTinHopDong(string id, [Service] IHopDongLaoDongServices service)
    {
        return service.GetDetailAsync(id);
    }

    [Authorize(Policy = "HOPDONG_VIEW")]
    public Task<HopDongExpiryResult> KiemTraThoiHanHopDong([Service] IHopDongLaoDongServices service)
    {
        return service.GetExpiringAsync();
    }
}
