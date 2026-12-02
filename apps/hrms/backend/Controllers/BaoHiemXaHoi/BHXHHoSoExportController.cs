using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Services.BaoHiemXaHoi;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Controllers.BaoHiemXaHoi;

[ApiController]
[Authorize(Policy = BHXHHoSoConstants.View)]
[Route("api/bhxh/ho-so")]
public sealed class BHXHHoSoExportController(BHXHHoSoService service, BHXHToKhaiPdfWriter writer,
    ILogger<BHXHHoSoExportController> logger) : ControllerBase
{
    [HttpGet("{maNV}/to-khai.pdf")]
    public async Task<IActionResult> Export(string maNV, CancellationToken cancellationToken)
    {
        Response.Headers.CacheControl = "no-store";
        try
        {
            var record = await service.GetForExportAsync(maNV, cancellationToken);
            return File(writer.Create(record), "application/pdf", $"TK1-TS-{record.MaNV}.pdf");
        }
        catch (BusinessException ex) when (ex.Message == BHXHHoSoConstants.NotFound)
        {
            return NotFound(new { Code = ex.Message });
        }
        catch (BusinessException ex) when (ex.Message == ErrorMessagesCode.Common.InvalidInput)
        {
            return BadRequest(new { Code = ex.Message });
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            logger.LogError(ex, "TK1-TS PDF export failed");
            return StatusCode(StatusCodes.Status500InternalServerError, new { Code = ErrorMessagesCode.Common.InternalError });
        }
    }
}
