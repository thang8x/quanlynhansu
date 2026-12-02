using System.Globalization;
using HrmsApi.Dto.DiMuonVeSom;

namespace PerformanceReview.Baselines;

internal static class DiMuonVeSomReportTextBaseline
{
    public const string Title = "BÁO CÁO ĐI MUỘN, VỀ SỚM";
    public static string Filters(DiMuonVeSomFilter filter) =>
        $"Tháng {filter.Thang:D2}/{filter.Nam:D4}  |  Bộ phận: {filter.MaBoPhan ?? "Tất cả"}  |  Tên: {filter.Ten ?? "Tất cả"}";
    public static string Summary(IReadOnlyCollection<DiMuonVeSomDto> rows) =>
        $"Số bản ghi: {rows.Count:N0}  |  Tổng đi trễ: {rows.Sum(r => (long)r.DiTre):N0} phút  |  Tổng về sớm: {rows.Sum(r => (long)r.VeSom):N0} phút";
    public static string Date(DateTime? value) => value?.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture) ?? "";
}
