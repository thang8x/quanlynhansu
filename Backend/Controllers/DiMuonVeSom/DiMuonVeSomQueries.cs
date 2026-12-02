using HotChocolate.Authorization;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.DiMuonVeSom;
using HrmsApi.Services.DiMuonVeSom;

namespace HrmsApi.Controllers.DiMuonVeSom;

[ExtendObjectType(typeof(RootQueries))]
public sealed class DiMuonVeSomQueries
{
    [Authorize]
    public async Task<ActionResults<DiMuonVeSomPage>> DiMuonVeSom(DiMuonVeSomInput input,
        [Service] IDiMuonVeSomService service, [Service] ILogger<DiMuonVeSomQueries> logger, CancellationToken cancellationToken)
    {
        try { return new() { Data = await service.GetPageAsync(input, cancellationToken) }; }
        catch (BusinessException ex) { return new() { IsResults = false, Message = ex.Message }; }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested) { throw; }
        catch (Exception ex)
        {
            logger.LogError(ex, "Late arrival/early departure query failed");
            return new() { IsResults = false, Message = ErrorMessagesCode.Common.InternalError };
        }
    }
}
