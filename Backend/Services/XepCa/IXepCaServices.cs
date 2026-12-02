using HrmsApi.Common;
using HrmsApi.Dto;
using HrmsApi.Dto.XepCa;
using HrmsApi.Repositories;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.XepCa;

public interface IXepCaServices
{
    public Task<ActionResults<PhanCongCaManualResultDto>> SavePhanCongCaManualAsync(
        IReadOnlyList<PhanCongCaManualInput> danhSach, CancellationToken cancellationToken = default);
    public Task<ActionResults<CaLamViecDonNghiPhepDto>> GetCaLamViecDonNghiPhepAsync(string maNhanVien, DateTime ngay);
    public Task<ActionResults<List<LeaveHistoryDto>>> GetLeaveHistoryAsync(DateTime tuNgay, DateTime denNgay, string? maBoPhan, string? maNhanVien);
    public Task<ActionResults<List<PhanCongCaDto>>> GetDanhSachCaTheoNgayAsync(string selectedNgay, string boPhan);
    public Task<ActionResults<YeuCauDoiCaDto>> DoiCaAsync(long idCaYeuCauDoi, long idCaDuocDoi, string? lyDoDoiCa = null, DateTime? expectedUpdatedAtA = null, DateTime? expectedUpdatedAtB = null);
    public Task<ActionResults<LichXoayCaResultDto>> CreateLichXoayCaAsync(LichXoayCaInput input);
    public Task<ActionResults<NhanVienNghiPhepDto>> CreateNhanVienNghiPhepAsync(NhanVienNghiPhepInput input);
    public Task<ActionResults<DuyetDonNghiPhepDto>> DuyetDonNghiPhepAsync(DuyetDonNghiPhepInput input);
    public Task<ActionResults<BaoCaoCaLamViecThangDto>> GetBaoCaoCaLamViecThangAsync(int nam, int thang, string? maBoPhan, string? maNhanVien);
    public Task<ActionResults<List<BaoCaoTongHopLogChamCongThangDto>>> GetBaoCaoTongHopLogChamCongThangAsync(
        int thang, int nam, string? maBoPhan, CancellationToken cancellationToken);
    public Task<ActionResults<List<CaLamViecDto>>> GetCaLamViecAsync(string? maBoPhan, string? loaiHinhLamViec, bool? isActive, string? maCa = null);
    public Task<ActionResults<CaLamViecDto>> SaveCaLamViecAsync(CaLamViecInput input, bool create);
    public Task<ActionResults<bool?>> DeleteCaLamViecAsync(string maCa);
    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaAsync(DateOnly tuNgay, DateOnly denNgay,
        string? maBoPhan, string? maNhanVien, string? trangThai);
    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaTheoTuanAsync(DateOnly ngayBatDauTuan, string? maBoPhan);
    public Task<ActionResults<List<PhanCongCaDto>>> GetPhanCongCaTheoThangAsync(int nam, int thang, string? maBoPhan);
    public Task<ActionResults<List<LichLamViecMauDto>>> GetLichLamViecMauAsync(string? code, string? department, bool? active);
    public Task<ActionResults<List<LichLamViecMauDto>>> SaveLichLamViecMauAsync(LichLamViecMauInput input, bool create);
    public Task<ActionResults<bool?>> DeleteLichLamViecMauAsync(string code);
    public Task<ActionResults<bool?>> ChangeScheduleStatusAsync(long id, DateTime date, bool confirm);
    public Task<ActionResults<int?>> LockPhanCongCaAsync(LockPhanCongCaInput input);
    public Task<ActionResults<int?>> DuyetPhanCongCaTheoTuanAsync(DateOnly ngayBatDauTuan, string? maBoPhan);
    public Task<ActionResults<List<YeuCauDoiCaDto>>> GetYeuCauDoiCaAsync(DateTime from, DateTime to, string? status);
    public Task<ActionResults<bool?>> ChangeSwapStatusAsync(long id, DateTime date, bool reject);
    public Task<ActionResults<List<NhanVienXepCaDto>>> GetNhanVienXepCaAsync(string? department, string? employee, string? keyword, string? workType, bool? active);
    public Task<ActionResults<List<NhanVienChuaXepCaDto>>> GetNhanVienChuaXepCaAsync(DateTime tuNgay, DateTime denNgay, string? department, string? keyword);
    public Task<ActionResults<PhanCongCaDto>> CreatePhanCongCaAsync(PhanCongCaInput input);
    public Task<ActionResults<PhanCongCaDto>> UpdatePhanCongCaAsync(UpdatePhanCongCaInput input);
    public Task<ActionResults<PhanCongHangLoatDto>> CreatePhanCongHangLoatAsync(PhanCongHangLoatInput input);
    public Task<ActionResults<PhanCongHangLoatDto>> CreateLichHanhChinhAsync(int thang, int nam);
    public Task<ActionResults<PhanCongHangLoatDto>> ApplyLichLamViecMauAsync(ApDungMauLichInput input);
    public Task<ActionResults<bool?>> CreateYeuCauDoiCaAsync(YeuCauDoiCaInput input);
    public Task<ActionResults<YeuCauDoiCaDto>> ApproveYeuCauDoiCaAsync(long id, DateTime date);
}



