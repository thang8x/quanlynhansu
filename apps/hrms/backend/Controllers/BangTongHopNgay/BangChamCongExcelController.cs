using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Services.BangTongHopNgay;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Controllers.BangTongHopNgay;

[ApiController]
[Authorize]
[Route("api/bang-cham-cong")]
public sealed class BangChamCongExcelController(
    IBangChamCongExcelService service, ILogger<BangChamCongExcelController> logger) : ControllerBase
{
    [HttpGet("export-excel")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> ExportExcel([FromQuery] int thang, [FromQuery] int nam,
        [FromQuery] string? maBoPhan = null, [FromQuery] string? maNhanVien = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var file = await service.ExportAsync(thang, nam, maBoPhan, maNhanVien, cancellationToken);
            return File(file.Content, BangChamCongExcelFile.ContentType, file.FileName);
        }
        catch (BusinessException ex)
        {
            if (ex.Message == ErrorMessagesCode.Common.InvalidCurrentUser)
                return Unauthorized(new { Code = ex.Message });
            return BadRequest(new { Code = ex.Message });
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Export attendance Excel failed for {Month}/{Year}.", thang, nam);
            return StatusCode(StatusCodes.Status500InternalServerError,
                new { Code = ErrorMessagesCode.Common.InternalError });
        }
    }
}
