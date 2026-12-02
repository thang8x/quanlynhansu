using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public interface IXepCaData
{
    public Task<List<PhanCongCaManualRowDto>> SavePhanCongCaManualAsync(
        IReadOnlyList<PhanCongCaManualInput> rows, string user, DateTime now, IUnitOfWorks uow, CancellationToken cancellationToken);
    public Task<List<CaLamViecDonNghiPhepDto>> GetCaLamViecDonNghiPhepAsync(string maNhanVien, DateTime ngay, string? maBoPhan);
    public Task<List<LeaveHistoryDto>> GetLeaveHistoryAsync(DateTime tuNgay, DateTime denNgay, string? maBoPhan, string? maNhanVien);
    public Task<List<PhanCongCaDto>> GetDanhSachCaTheoNgayAsync(string selectedNgay, string boPhan, IUnitOfWorks uow);
    public Task<List<SwapScheduleRow>> GetSwapSchedulesAsync(long requestId, long otherId, IUnitOfWorks uow);
    public Task<List<SwapScheduleRow>> GetSwapEmployeeSchedulesAsync(string employee, string otherEmployee, IUnitOfWorks uow);
    public Task<List<SwapLeaveRow>> GetSwapLeavesAsync(string employee,string otherEmployee,IUnitOfWorks uow);
    public Task<List<SwapDemandRow>> GetSwapDemandsAsync(string department,string otherDepartment,IUnitOfWorks uow);
    public Task<List<SwapScheduleRow>> GetSwapStaffingSchedulesAsync(string department,string otherDepartment,DateTime date,DateTime otherDate,IUnitOfWorks uow);
    public Task<int> UpdateSwapScheduleAsync(PhanCongCaDto schedule, DateTime originalDate, string user, IUnitOfWorks uow);
    public Task<YeuCauDoiCaDto?> InsertCompletedSwapAsync(YeuCauDoiCaDto request, string user, IUnitOfWorks uow);
    public Task<List<RotationEmployee>> GetRotationEmployeesAsync(string department, DateTime from, DateTime to, string activeStatus, IUnitOfWorks uow);
    public Task<List<CaLamViecDto>> GetRotationShiftsAsync(string department, IUnitOfWorks uow);
    public Task<List<RotationDemand>> GetRotationDemandAsync(string department, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<List<RotationFixedShift>> GetRotationFixedShiftsAsync(string department, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<List<RotationExistingSchedule>> GetRotationExistingAsync(string department, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<List<LichXoayCaRowDto>> SaveRotationAsync(string rowsJson, string department, string user, IUnitOfWorks uow);
    public Task<List<NhanVienXepCaDto>> GetLeaveEmployeeAsync(string employee, IUnitOfWorks uow);
    public Task<bool> LeaveTypeExistsAsync(string code, IUnitOfWorks uow);
    public Task<List<PhanCongCaDto>> GetLeaveSchedulesAsync(string employee, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<bool> LeaveOverlapsAsync(NhanVienNghiPhepInput input, IUnitOfWorks uow);
    public Task<long> InsertLeaveAsync(NhanVienNghiPhepDto leave, string user, DateTime now, IUnitOfWorks uow);
    public Task<int> UpdateLeaveScheduleAsync(PhanCongCaDto row, string code, string user, DateTime now, IUnitOfWorks uow);
    public Task<LeaveApprovalRequest?> GetLeaveForApprovalAsync(long id, IUnitOfWorks uow);
    public Task<List<LeaveApprovalSchedule>> GetLeaveApprovalSchedulesAsync(string employee, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<bool> HasApprovedLeaveOverlapAsync(long id, string employee, DateTime from, DateTime to, IUnitOfWorks uow);
    public Task<DuyetDonNghiPhepDto?> SaveLeaveApprovalAsync(LeaveApprovalRequest leave, string changesJson,
        string approver, string user, DateTime now, IUnitOfWorks uow);
    public Task<BaoCaoCaLamViecThangDto> GetBaoCaoCaLamViecThangAsync(int nam, int thang, string? maBoPhan, string? maNhanVien);
    public Task<List<BaoCaoTongHopLogChamCongThangDto>> GetBaoCaoTongHopLogChamCongThangAsync(
        int thang, int nam, string? maBoPhan, CancellationToken cancellationToken);
    public Task<List<CaLamViecDto>> GetCaLamViecAsync(string? maBoPhan, string? loaiHinhLamViec, bool? isActive, string? maCa = null);
    public Task<string?> SaveCaLamViecAsync(CaLamViecInput input, bool create, string user, IUnitOfWorks uow);
    public Task<string?> DeleteCaLamViecAsync(string maCa, string user, IUnitOfWorks uow);
    public Task<List<PhanCongCaDto>> GetPhanCongCaAsync(DateOnly tuNgay, DateOnly denNgay,
        string? maBoPhan, string? maNhanVien, string? trangThai);
    public Task<List<LichLamViecMauDto>> GetTemplatesAsync(string? code, string? department, bool? active, IUnitOfWorks? uow = null);
    public Task<string?> SaveTemplateAsync(LichLamViecMauInput input, bool create, string user, IUnitOfWorks uow);
    public Task<string?> DeleteTemplateAsync(string code, string user, IUnitOfWorks uow);
    public Task<string?> ChangeScheduleStatusAsync(long id, DateTime date, string next, string user, IUnitOfWorks uow);
    public Task<int> LockSchedulesAsync(LockPhanCongCaInput input, string user, IUnitOfWorks uow);
    public Task<int> ApproveWeeklySchedulesAsync(DateOnly weekStart, string? department, string user, IUnitOfWorks uow);
    public Task<List<YeuCauDoiCaDto>> GetSwapRequestsAsync(DateTime from, DateTime to, string? status);
    public Task<string?> ChangeSwapStatusAsync(long id, DateTime date, string next, string user, string employee, IUnitOfWorks uow);
    public Task<List<NhanVienXepCaDto>> GetEmployeesAsync(string? department, string? employee, string? keyword, string? workType, string activeStatus);
    public Task<List<NhanVienChuaXepCaRowDto>> GetNhanVienChuaXepCaAsync(DateTime tuNgay, DateTime denNgay, string? department, string? keyword, string activeStatus);
    public Task<long> CreateIndividualAssignmentAsync(PhanCongCaInput input, string user, string activeStatus, IUnitOfWorks uow);
    public Task<List<PhanCongCaLoiDto>> AssignAsync(string employeesJson, DateTime from, DateTime to, string? shift, string? template, string? department, int source, string? note, string user, string activeStatus, long? updateId, IUnitOfWorks uow, TimeSpan? startTime = null, TimeSpan? endTime = null, bool? toanCa = null, string? maLoaiNghiPhep = null);
    public Task<List<PhanCongCaLoiDto>> AssignRowsAsync(string assignmentsJson, string user, string activeStatus, IUnitOfWorks uow);
    public Task<List<PhanCongCaLoiDto>> AssignAdministrativeMonthAsync(int thang, int nam, string user, string activeStatus, IUnitOfWorks uow);
    public Task<PhanCongCaDto?> GetScheduleAsync(long id, DateTime date, IUnitOfWorks uow);
    public Task<YeuCauDoiCaDto?> GetSwapAsync(long id, DateTime date, IUnitOfWorks uow);
    public Task<string?> CreateSwapAsync(YeuCauDoiCaInput input, string employee, string user, string activeStatus, IUnitOfWorks uow);
    public Task<string?> ApproveSwapAsync(long id, DateTime date, string approver, string user, string activeStatus, IUnitOfWorks uow);
}



