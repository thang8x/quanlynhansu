using HrmsApi.Dto.NhanVienNghiPhep;

namespace HrmsApi.Repositories.NhanVienNghiPhep;

public interface INhanVienNghiPhepQueryData
{
    Task<LichSuNhanVienNghiPhepPage> GetHistoryAsync(int thang, int nam,
        string? maBoPhan, string? maNhanVien, string? tinhTrang, int pageIndex, int pageSize);
    Task<ThongKeNghiPhepCuaNhanVienDto> GetStatisticsAsync(DateTime tuNgay, DateTime denNgayExclusive,
        string maNhanVien, string? maBoPhan);
}
