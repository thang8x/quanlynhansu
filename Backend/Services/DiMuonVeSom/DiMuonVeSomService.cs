using System.Security.Claims;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Repositories.DiMuonVeSom;
using static HrmsApi.Common.ServiceValidation;

namespace HrmsApi.Services.DiMuonVeSom;

public sealed class DiMuonVeSomService(IDiMuonVeSomData data, IHttpContextAccessor context,
    DiMuonVeSomPdfWriter pdf, IConfiguration configuration, TimeProvider? timeProvider = null) : IDiMuonVeSomService
{
    private DiMuonVeSomFilter Validate(DiMuonVeSomFilter input)
    {
        context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser, 50);
        Require(input != null && input.Thang is >= 1 and <= 12 && input.Nam is >= 1753 and <= 9998,
            ErrorMessagesCode.Common.InvalidInput);
        string? name = string.IsNullOrWhiteSpace(input!.Ten) ? null : input.Ten.Trim();
        string? department = string.IsNullOrWhiteSpace(input.MaBoPhan) ? null : input.MaBoPhan.Trim().ToUpperInvariant();
        Require((name == null || (name.Length <= 100 && !name.Any(char.IsControl)))
            && (department == null || ValidCode(department, 2)), ErrorMessagesCode.Common.InvalidInput);
        var principal = context.HttpContext!.User;
        if (!principal.IsInRole(PermissionConstants.POLICY_ADMIN) && !principal.IsInRole(PermissionConstants.POLICY_HR_STAFF))
        {
            Require(principal.IsInRole(PermissionConstants.POLICY_HOD), NghiPhepConstants.AccessDenied);
            var own = principal.FindFirstValue(AuthenticationConstants.DepartmentClaim)?.Trim().ToUpperInvariant();
            Require(ValidCode(own, 2) && (department == null || department == own), NghiPhepConstants.AccessDenied);
            department = own;
        }
        return new() { Thang = input.Thang, Nam = input.Nam, Ten = name, MaBoPhan = department };
    }

    public async Task<DiMuonVeSomPage> GetPageAsync(DiMuonVeSomInput input, CancellationToken cancellationToken = default)
    {
        var filter = Validate(input);
        Require(input.PageIndex >= PagingConstants.FirstPage && input.PageSize is >= 1 and <= PagingConstants.MaxPageSize, ErrorMessagesCode.Common.InvalidInput);
        cancellationToken.ThrowIfCancellationRequested();
        return await data.GetPageAsync(filter, input.PageIndex, input.PageSize, cancellationToken);
    }

    public Task<DiMuonVeSomFile> ExportPdfAsync(DiMuonVeSomFilter filter, CancellationToken cancellationToken = default) => ExportAsync(filter, true, cancellationToken);
    public Task<DiMuonVeSomFile> ExportExcelAsync(DiMuonVeSomFilter filter, CancellationToken cancellationToken = default) => ExportAsync(filter, false, cancellationToken);

    private async Task<DiMuonVeSomFile> ExportAsync(DiMuonVeSomFilter input, bool asPdf, CancellationToken cancellationToken)
    {
        var filter = Validate(input);
        int maxRows = configuration.GetValue<int?>(ReportConstants.MaxExportRowsKey) ?? ReportConstants.DefaultMaxExportRows;
        Require(maxRows is >= 1 and <= ReportConstants.MaxConfiguredExportRows, ErrorMessagesCode.Common.InvalidInput);
        cancellationToken.ThrowIfCancellationRequested();
        var rows = await data.GetExportRowsAsync(filter, maxRows + 1, cancellationToken);
        Require(rows.Count <= maxRows, ReportConstants.ExportTooManyRows);
        var preparedAt = TimeZoneInfo.ConvertTimeBySystemTimeZoneId((timeProvider ?? TimeProvider.System).GetUtcNow(),
            KyChamCongConstants.BusinessTimeZone).DateTime;
        byte[] content = asPdf ? pdf.Create(filter, rows, preparedAt, cancellationToken)
            : DiMuonVeSomExcelWriter.Create(filter, rows, preparedAt, cancellationToken);
        return new(content, $"DiMuonVeSom_{filter.Nam:D4}_{filter.Thang:D2}." + (asPdf ? "pdf" : "xlsx"),
            asPdf ? ReportConstants.PdfContentType : ReportConstants.ExcelContentType);
    }
}
