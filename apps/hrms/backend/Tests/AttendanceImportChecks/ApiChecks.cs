using HrmsApi.Services.DongBoChamCong;
using Microsoft.AspNetCore.Mvc;

public static class ApiChecks
{
    public static Task Run()
    {
        var assembly = typeof(AttendanceSyncService).Assembly;
        var routes = assembly.GetTypes()
            .Where(type => typeof(ControllerBase).IsAssignableFrom(type))
            .SelectMany(type => type.GetCustomAttributes(typeof(RouteAttribute), inherit: true).Cast<RouteAttribute>())
            .Select(route => route.Template ?? "")
            .ToList();
        var activeImportRoutes = routes.Where(route =>
            route.StartsWith("api/attendance/imports", StringComparison.OrdinalIgnoreCase)
            || route.StartsWith("api/cham-cong/import-rows", StringComparison.OrdinalIgnoreCase)).ToList();
        if (activeImportRoutes.Count > 0)
            throw new Exception("Retired attendance import routes remain: " + string.Join(", ", activeImportRoutes));
        Console.WriteLine("PASS HTTP attendance upload/status/confirm/retry REST routes removed");
        return Task.CompletedTask;
    }
}
