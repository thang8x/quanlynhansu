using System.Text.Json;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Services.DongBoChamCong;
public static class AttendanceRowsChecks
{
 public static void Run()
 {
  var passed=0;void Check(bool value,string label){if(!value)throw new Exception(label);passed++;Console.WriteLine("PASS "+label);}
  AttendanceRowsRequest Request(string json)=>JsonSerializer.Deserialize<AttendanceRowsRequest>(json,new JsonSerializerOptions{PropertyNameCaseInsensitive=true})!;
  var file=AttendanceFrontendRows.ToEvents(Request("""{"rows":[{"line":42,"machineNo":1,"user":"000012","time":"01/10/2026 05:48:00","eventType":1,"status":"valid"},{"machineNo":1,"user":"000012","time":"01/10/2026 17:48:00","eventType":"0"}]}"""));
  var normalizer=new AttendanceNormalizer();var first=normalizer.NormalizeFrontend(file[0]);var last=normalizer.NormalizeFrontend(file[1]);
  Check(first.Data?.DeviceUserId=="000012" && first.RowNumber==42,"frontend preserves user zeros and source line");
  Check(first.Data?.Timestamp==new DateTime(2026,10,1,5,48,0),"display timestamp retains local hour");
  Check(first.Data?.EventCode=="I" && last.Data?.EventCode=="O","numeric and string event codes translated");
  Check(first.Data?.DeduplicationKey!=last.Data?.DeduplicationKey,"multiple punches on same day retained");
  foreach(var code in new[]{"I","O","U"}) {
   var converted=AttendanceFrontendRows.ToEvents(new AttendanceRowsRequest(){Rows=[new(){MachineNo=1,User="000012",Time="01/10/2026 05:48:00",EventType=JsonSerializer.SerializeToElement(code)}]});
   Check(normalizer.NormalizeFrontend(converted[0]).Data?.EventCode==code,"retains event "+code);
  }
  var iso=AttendanceFrontendRows.ToEvents(new AttendanceRowsRequest(){Rows=[new(){MachineNo=1,User="000012",Time="2026-09-30T22:48:00Z",EventType=JsonSerializer.SerializeToElement(1)}]});
  Check(normalizer.NormalizeFrontend(iso[0]).Data?.DeduplicationKey==first.Data?.DeduplicationKey,"UTC and local forms deduplicate equally");
  var bad=AttendanceFrontendRows.ToEvents(Request("""{"rows":[{"machineNo":1,"user":"000012","time":"31/02/2026 05:48:00","eventType":"I","status":"valid"}]}"""));
  Check(normalizer.NormalizeFrontend(bad[0]).ErrorCode==AttendanceSyncConstants.DateInvalid,"frontend valid flag cannot bypass date validation");
  var request=new AttendanceRowsRequest();for(var i=0;i<3000;i++)request.Rows.Add(new(){MachineNo=1,User="000012",Time=new DateTime(2026,10,1).AddSeconds(i%1500).ToString("dd/MM/yyyy HH:mm:ss"),EventType=JsonSerializer.SerializeToElement(1)});
  var large=AttendanceFrontendRows.ToEvents(request);var results=large.Select(r=>normalizer.NormalizeFrontend(r)).ToList();
  Check(results.Count==3000 && results.All(r=>r.Data!=null) && results.Select(r=>r.Data!.DeduplicationKey).Distinct().Count()==1500,"3000-row payload retains 1500 distinct punches and identifies repeat keys");
  foreach(var count in new[]{1,499,500,501,1001,AttendanceSyncConstants.MaxRows})
  {
   var variable=new AttendanceRowsRequest {Rows=Enumerable.Range(0,count).Select(i=>new AttendanceFrontendRow {
    MachineNo=1,User="000012",Time=new DateTime(2026,10,1).AddSeconds(i).ToString("dd/MM/yyyy HH:mm:ss"),EventType=JsonSerializer.SerializeToElement(1)}).ToList()};
   var converted=AttendanceFrontendRows.ToEvents(variable);
   var chunks=converted.Chunk(AttendanceSyncConstants.BatchSize).ToList();
   Check(converted.Count==count && chunks.Sum(c=>c.Length)==count && chunks.All(c=>c.Length<=AttendanceSyncConstants.BatchSize),$"variable N={count} preserves all rows including final partial batch");
  }
  try{AttendanceFrontendRows.ToEvents(new AttendanceRowsRequest());throw new Exception("empty accepted");}catch(BusinessException e){Check(e.Message==AttendanceSyncConstants.RowInvalid,"empty payload rejected");}
  Console.WriteLine($"ALL {passed} ATTENDANCE ROW CHECKS PASSED");
 }
}
