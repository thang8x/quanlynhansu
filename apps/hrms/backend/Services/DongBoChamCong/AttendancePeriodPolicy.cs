using HrmsApi.Constants;
using HrmsApi.Dto.DongBoChamCong;
namespace HrmsApi.Services.DongBoChamCong;

public static class AttendancePeriodPolicy
{
    public static string Signal(IEnumerable<AttendancePeriodRow> source)
    {
        var rows=source.ToList();
        if(rows.Any(p=>p.TrangThai.Trim() is KyChamCongConstants.Closed or KyChamCongConstants.Locked))return AttendanceSyncConstants.LateData;
        return rows.Count>0 && rows.All(p=>p.TrangThai.Trim() is KyChamCongConstants.Open or AttendanceSyncConstants.ReopenedPeriod)
            ?AttendanceSyncConstants.Recalculate:AttendanceSyncConstants.PeriodReview;
    }
}
public sealed class AttendancePartitionBoundary
{
    public DateTime? BoundaryValue { get; set; }
    public bool RangeRight { get; set; }
}
