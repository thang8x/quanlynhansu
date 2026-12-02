using System.Data;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Repositories.DongBoChamCong;
using Microsoft.Data.SqlClient;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed class AttendanceMappingResolver(AttendanceSyncRepository repository)
{
    public void Validate(IReadOnlyList<AttendanceSchemaColumn> schema)
    {
        if(new[]{"MaThietBi","MaNguoiDungMay","MaNhanVien","TuNgay","DenNgay"}.Any(column=>!schema.Any(s=>s.TableName=="NhanVienMaChamCong" && s.ColumnName==column)))throw new BusinessException(C.MappingRequired);
    }
    public static string? UniqueEmployee(IEnumerable<AttendanceMappingRow> rows)
    {
        var employees=rows.Select(r=>r.MaNhanVien.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        return employees.Count==1 && employees[0].Length is >0 and <=C.UserIdMaxLength?employees[0]:null;
    }
    public async Task<string?> ResolveAsync(NormalizedAttendanceEvent row,SqlConnection connection,SqlTransaction transaction,CancellationToken ct)
    {
        var rows=await repository.ReadAsync<AttendanceMappingRow>("Mapping",connection,transaction,ct,
            AttendanceSyncRepository.P("@Device",SqlDbType.Int,row.DeviceId),AttendanceSyncRepository.P("@UserId",SqlDbType.Char,row.DeviceUserId,6),
            AttendanceSyncRepository.P("@Date",SqlDbType.Date,row.Timestamp.Date));
        return UniqueEmployee(rows);
    }
}
public sealed class AttendanceSchemaColumn
{
    public string TableName { get; set; } = "";
    public string ColumnName { get; set; } = "";
    public string TypeName { get; set; } = "";
    public short MaxLength { get; set; }
    public byte Scale { get; set; }
}
