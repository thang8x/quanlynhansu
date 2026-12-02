using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Services.DiMuonVeSom;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Controllers.DiMuonVeSom;

[ApiController]
[Authorize]
[Route("api/di-muon-ve-som")]
public sealed class DiMuonVeSomExportController(IDiMuonVeSomService service, ILogger<DiMuonVeSomExportController> logger) : ControllerBase
{
    [HttpGet("export-pdf")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    public Task<IActionResult> ExportPdf([FromQuery] DiMuonVeSomFilter filter, CancellationToken cancellationToken) =>
        Download(() => service.ExportPdfAsync(filter, cancellationToken), cancellationToken);

    [HttpGet("export-excel")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    public Task<IActionResult> ExportExcel([FromQuery] DiMuonVeSomFilter filter, CancellationToken cancellationToken) =>
        Download(() => service.ExportExcelAsync(filter, cancellationToken), cancellationToken);

    private async Task<IActionResult> Download(Func<Task<DiMuonVeSomFile>> export, CancellationToken cancellationToken)
    {
        try
        {
            var file = await export();
            Response.Headers.CacheControl = "no-store";
            return File(file.Content, file.ContentType, file.FileName);
        }
        catch (BusinessException ex)
        {
            int status = ex.Message switch
            {
                ErrorMessagesCode.Common.InvalidCurrentUser => StatusCodes.Status401Unauthorized,
                NghiPhepConstants.AccessDenied => StatusCodes.Status403Forbidden,
                ReportConstants.ExportTooManyRows => StatusCodes.Status413PayloadTooLarge,
                ReportConstants.PdfFontNotFound => StatusCodes.Status500InternalServerError,
                _ => StatusCodes.Status400BadRequest
            };
            return StatusCode(status, new { Code = ex.Message });
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Late arrival/early departure export failed");
            return StatusCode(StatusCodes.Status500InternalServerError, new { Code = ErrorMessagesCode.Common.InternalError });
        }
    }
}
