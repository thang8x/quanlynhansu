namespace HrmsApi.Services.DongBoChamCong;

public static class AttendancePartitionPolicy
{
    public static bool Contains(DateTime timestamp,IReadOnlyList<AttendancePartitionBoundary> partitions)
    {
        if(partitions.Count==0)return true; // Not partitioned.
        var bounds=partitions.Where(p=>p.BoundaryValue.HasValue).Select(p=>p.BoundaryValue!.Value).ToList();
        if(bounds.Count<2)return false; // Do not silently use an unbounded catch-all partition.
        var min=bounds.Min();var max=bounds.Max();
        return partitions[0].RangeRight?timestamp>=min && timestamp<max:timestamp>min && timestamp<=max;
    }
}
