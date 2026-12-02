using System.Data;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<List<LeaveHistoryDto>> GetLeaveHistoryAsync(DateTime tuNgay, DateTime denNgay, string? maBoPhan, string? maNhanVien) =>
        db.ExecuteQueryAsync<LeaveHistoryDto>(Sql("LeaveHistory"), parameters: [
            Parameter("@TuNgay", SqlDbType.DateTime, tuNgay),
            Parameter("@DenNgay", SqlDbType.DateTime, denNgay),
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2),
            Parameter("@MaNhanVien", SqlDbType.Char, maNhanVien, 6)
        ]);
}
