using HrmsApi.Dto.HopDongLaoDong;

namespace HrmsApi.Services.HopDongLaoDong;

public interface IHopDongLaoDongServices
{
    public Task<string> GenerateContractNumberAsync(string maLoaiHopDong, DateTime ngayKyHopDong);
    public Task<HopDongPage> GetListAsync(DanhSachHopDongInput input);
    Task<NhanVienHopDongPage> GetEmployeeListAsync(DanhSachHopDongInput input);
    Task<HopDongPage> GetEmployeeContractsAsync(string maNhanVien, int pageIndex, int pageSize);
    Task<HopDongStatistics> GetStatisticsAsync();
    public Task<List<HopDongDto>> GetHistoryAsync(string maNhanVien);
    public Task<HopDongDetailDto> GetDetailAsync(string id);
    public Task<HopDongExpiryResult> GetExpiringAsync();
    public Task<HopDongExpiryMutationResponse> ExpireAsync(CancellationToken cancellationToken);
    public Task<HopDongMutationResponse> CreateAsync(CreateHopDongInput input);
    Task<HopDongMutationResponse> UpdateAsync(UpdateHopDongInput input);
    public Task<HopDongMutationResponse> ChangeStatusAsync(ChuyenTrangThaiHopDongInput input);
    public Task<CreateHopDongThuViecResponse> CreateFromReceptionAsync(CreateHopDongThuViecTuTiepNhanInput input);
}
