using HrmsApi.Dto.HopDongLaoDong;
using HrmsApi.Services.HopDongLaoDong;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HrmsApi.Controllers.HopDongLaoDong;

[ApiController]
[Authorize]
[Route("api/hop-dong-lao-dong")]
public sealed class HopDongLaoDongApiController(
    IHopDongLaoDongServices service,
    ILogger<HopDongLaoDongApiController> logger) : ControllerBase
{
    [HttpPost("expire")]
    [Authorize(Policy = "HOPDONG_STATUS_UPDATE")]
    [ProducesResponseType(typeof(HopDongExpiryMutationResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> Expire(CancellationToken cancellationToken)
    {
        try
        {
            HopDongExpiryMutationResponse result = await service.ExpireAsync(cancellationToken);
            return result.Success
                ? Ok(result)
                : StatusCode(StatusCodes.Status500InternalServerError, result);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Contract expiry REST API failed.");
            return StatusCode(StatusCodes.Status500InternalServerError, new HopDongExpiryMutationResponse
            {
                Success = false,
                Message = "INTERNAL_ERROR",
                UpdatedCount = 0
            });
        }
    }
}
