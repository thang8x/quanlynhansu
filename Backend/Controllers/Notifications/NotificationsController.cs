using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto;
using HrmsApi.Dto.Notifications;
using HrmsApi.Services.Notifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Controllers.Notifications;

[ApiController,Authorize,Route("api/notifications"),EnableRateLimiting("notification-commands")]
[RequestSizeLimit(NotificationConstants.MaxRequestBytes)]
[ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class NotificationsController(NotificationService service,NotificationPublicationService publications,ILogger<NotificationsController> logger):ControllerBase
{
    [HttpPost("attendance/publications"),Authorize(Policy=NotificationConstants.Send)]
    public Task<IActionResult> Publish(PublicationInput input,CancellationToken ct)=>Respond(async()=>await publications.PublishAsync(input,ct),201);
    [HttpGet("attendance/publications/{id:long:min(1)}/versions/{version:int:min(1)}"),Authorize(Policy=NotificationConstants.View)]
    public Task<IActionResult> Published(long id,int version,CancellationToken ct)=>Respond(async()=>await publications.GetAsync(id,version,ct));
    [HttpGet,Authorize(Policy=NotificationConstants.View)]
    public Task<IActionResult> List([FromQuery]NotificationFilter filter,CancellationToken ct)=>Respond(async()=>await service.ListAsync(filter,ct));
    [HttpGet("{id:long:min(1)}/history"),Authorize(Policy=NotificationConstants.View)]
    public Task<IActionResult> History(long id,CancellationToken ct,int page=1,int pageSize=50)=>Respond(async()=>await service.HistoryAsync(id,page,pageSize,ct));
    [HttpGet("batches/{id:long:min(1)}/stats"),Authorize(Policy=NotificationConstants.View)]
    public Task<IActionResult> Stats(long id,CancellationToken ct)=>Respond(async()=>await service.StatisticsAsync(id,ct));
    [HttpPost("{id:long:min(1)}/retry"),Authorize(Policy=NotificationConstants.Retry)]
    public Task<IActionResult> Retry(long id,ReasonInput input,CancellationToken ct)=>Respond(()=>service.RetryAsync(id,input,ct));
    [HttpPost("{id:long:min(1)}/cancel"),Authorize(Policy=NotificationConstants.Send)]
    public Task<IActionResult> Cancel(long id,ReasonInput input,CancellationToken ct)=>Respond(()=>service.CancelAsync(id,input,ct));
    [HttpPost("{id:long:min(1)}/resolve-unknown"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> Resolve(long id,ResolveInput input,CancellationToken ct)=>Respond(()=>service.ResolveAsync(id,input,ct));
    [HttpGet("config/email"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> Config(CancellationToken ct)=>Respond(()=>service.ConfigAsync(ct));
    [HttpPut("config/email"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> SaveConfig(EmailConfigInput input,CancellationToken ct)=>Respond(async()=>await service.SaveConfigAsync(input,ct));
    [HttpGet("config"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> ChannelConfigs([FromQuery]string? maKenh,CancellationToken ct)=>Respond(async()=>await service.ChannelConfigsAsync(maKenh,ct));
    [HttpGet("config/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> ChannelConfig(long id,CancellationToken ct)=>Respond(async()=>await service.ChannelConfigAsync(id,ct));
    [HttpPost("config"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> CreateChannelConfig(ThongBaoCauHinhInput input,CancellationToken ct)=>Respond(async()=>await service.CreateChannelConfigAsync(input,ct),201);
    [HttpPut("config/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> UpdateChannelConfig(long id,ThongBaoCauHinhInput input,CancellationToken ct)=>Respond(async()=>await service.UpdateChannelConfigAsync(id,input,ct));
    [HttpDelete("config/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Config)]
    public Task<IActionResult> DeleteChannelConfig(long id,CancellationToken ct)=>Respond(()=>service.DeleteChannelConfigAsync(id,ct));
    [HttpGet("templates"),Authorize(Policy=NotificationConstants.Template)]
    public Task<IActionResult> Templates(CancellationToken ct,int page=1,int pageSize=50)=>Respond(async()=>await service.TemplatesAsync(page,pageSize,ct));
    [HttpGet("templates/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Template)]
    public Task<IActionResult> Template(long id,CancellationToken ct)=>Respond(async()=>await service.TemplateAsync(id,ct));
    [HttpPost("templates"),Authorize(Policy=NotificationConstants.Template)]
    public Task<IActionResult> CreateTemplate(TemplateInput input,CancellationToken ct)=>Respond(async()=>await service.SaveTemplateAsync(input,ct),201);
    [HttpPut("templates/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Template)]
    public Task<IActionResult> UpdateTemplate(long id,TemplateInput input,CancellationToken ct)=>Respond(async()=>await service.UpdateTemplateAsync(id,input,ct),201);
    [HttpDelete("templates/{id:long:min(1)}"),Authorize(Policy=NotificationConstants.Template)]
    public Task<IActionResult> DeleteTemplate(long id,CancellationToken ct)=>Respond(()=>service.DeleteTemplateAsync(id,ct));
    [HttpPost("preview"),Authorize(Policy=NotificationConstants.Send)]
    public Task<IActionResult> Preview(PreviewInput input,CancellationToken ct)=>Respond(async()=>await service.PreviewAsync(input,ct));
    [HttpPost("email/test"),Authorize(Policy=NotificationConstants.Config),EnableRateLimiting("notification-test")]
    public Task<IActionResult> Test(TestEmailInput input,CancellationToken ct)=>Respond(()=>service.TestAsync(input,ct),202);
    private async Task<IActionResult> Respond(Func<Task<object>> action,int status=200)
    {
        try{return StatusCode(status,new ActionResults<object>{Data=await action()});}
        catch(OperationCanceledException)when(HttpContext.RequestAborted.IsCancellationRequested){throw;}
        catch(BusinessException ex){return Error(ex.Message);}
        catch(SqlException ex)when(ex.Number==51090){return Error(NotificationConstants.Unavailable);}
        catch(SqlException ex)when(ex.Number==51032){return Error(NotificationConstants.NotFound);}
        catch(SqlException ex)when(ex.Number==51033||ex.Number is 2601 or 2627){return Error(NotificationConstants.Conflict);}
        catch(SqlException ex)when(ex.Number is >=51001 and <=51099 || ex.Number==547){return Error(NotificationConstants.Conflict);}
        catch(SqlException ex)when(ex.Number is 2812 or 208 or 201){return Error(NotificationConstants.Unavailable);}
        catch(Exception ex){logger.LogError("Notification API failed. ErrorType {ErrorType}",ex.GetType().Name);return Error("INTERNAL_ERROR");}
    }
    private IActionResult Error(string code)=>StatusCode(code switch{NotificationConstants.Validation=>400,NotificationConstants.Forbidden=>403,NotificationConstants.NotFound=>404,NotificationConstants.Conflict=>409,NotificationConstants.Unavailable=>503,_=>500},new ActionResults<object>{IsResults=false,Message=code});
}
