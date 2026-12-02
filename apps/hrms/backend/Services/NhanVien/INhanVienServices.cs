using HrmsApi.Dto;
using HrmsApi.Dto.NhanVien;

namespace HrmsApi.Services.NhanVien;

public interface INhanVienServices
{
    public Task<ActionResults<NhanVienPayload>> CreateAsync(NhanVienCreateInput input);
    public Task<ActionResults<NhanVienPayload>> CreateFromRecruitmentAsync(NhanVienTuTuyenDungInput input);
    public Task<ActionResults<NhanVienPayload>> UpdateAsync(NhanVienUpdateInput input);
    public Task<ActionResults<bool>> DeleteAsync(string maNhanVien);
    public Task<ActionResults<List<NhanVienDto>>> GetListAsync(string? keyword, string? maBoPhan = null);
    public Task<ActionResults<NhanVienDto>> GetDetailAsync(string maNhanVien);
    public Task<ActionResults<List<NhanVienQuanHeDto>>> GetQuanHeAsync(string maNhanVien);
    public Task<ActionResults<List<NhanVienQuaTrinhDaoTaoDto>>> GetQuaTrinhDaoTaoAsync(string maNhanVien);
    public Task<ActionResults<List<NhanVienKinhNghiemDto>>> GetKinhNghiemAsync(string maNhanVien);
    public Task<ActionResults<string>> GenerateCodeAsync();
}
