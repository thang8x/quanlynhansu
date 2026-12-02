using System.Reflection;
using System.Text;
using HrmsApi.Dto.DongBoChamCong;
using HrmsApi.Infrastructure.Storage;
using HrmsApi.Repositories.DongBoChamCong;
using HrmsApi.Services.DongBoChamCong;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

public static class StorageChecks
{
    public static async Task Run()
    {
        var root=System.IO.Path.Combine(System.IO.Path.GetTempPath(),"attendance-storage-check-"+Guid.NewGuid().ToString("N"));
        var settings=new AttendanceImportV2Options{StorageRoot=root,MaxFileBytes=256};var options=Options.Create(settings);
        var storage=new LocalImportFileStorage(options,new TestEnvironment());
        void Check(bool ok,string name){if(!ok)throw new Exception(name);Console.WriteLine("PASS STORAGE "+name);}
        async Task Reject(byte[] bytes,string name,int status)
        {
            using var input=new MemoryStream(bytes);
            try {await storage.SaveAsync(input,name,default);throw new Exception("Accepted invalid file");}
            catch(AttendanceImportException ex)when(ex.StatusCode==status){Console.WriteLine("PASS STORAGE rejects "+name+" "+status);}
        }
        try
        {
            await Reject([],"empty.dat",400);await Reject([1],"wrong.exe",400);await Reject(new byte[257],"large.dat",413);
            using var firstInput=new MemoryStream(Encoding.UTF8.GetBytes("abc"));
            var first=await storage.SaveAsync(firstInput,"../../sample.dat",default);
            Check(first.Name=="sample.dat" && first.Hash=="BA7816BF8F01CFEA414140DE5DAE2223B00361A396177A9CB410FF61F20015AD", "safe filename and SHA256 audit");
            using var secondInput=new MemoryStream(Encoding.UTF8.GetBytes("abc"));
            var second=await storage.SaveAsync(secondInput,"sample.dat",default);
            Check(first.Key!=second.Key && first.Hash==second.Hash,"random storage key permits repeated files");
            storage.Delete(first.Key);storage.Delete(second.Key);
            using var cancelInput=new MemoryStream(new byte[10]);using var cts=new CancellationTokenSource();cts.Cancel();
            try {await storage.SaveAsync(cancelInput,"cancel.dat",cts.Token);throw new Exception("Ignored cancellation");}
            catch(OperationCanceledException){Console.WriteLine("PASS STORAGE cancelled upload cleans up");}
            var repo=DispatchProxy.Create<IAttendanceImportRepository,NoRepositoryCalls>();
            var service=new AttendanceImportService(repo,storage,new AttendanceDatParser(options),options);
            using var badHeader=new MemoryStream(Encoding.UTF8.GetBytes("wrong header"));
            try {await service.UploadAsync(badHeader,"bad.dat","owner","trace",default);throw new Exception("Bad header accepted");}
            catch(AttendanceImportException ex)when(ex.StatusCode==422){Console.WriteLine("PASS STORAGE unsupported header rejected before creating SQL job");}
            Check(Directory.GetFiles(root).Length==0,"failed/cancelled/invalid uploads leave no files");
        }
        finally
        {
            if(Directory.Exists(root)){foreach(var file in Directory.GetFiles(root))File.Delete(file);Directory.Delete(root);}
        }
    }
    public class NoRepositoryCalls:DispatchProxy
    {
        protected override object? Invoke(MethodInfo? target,object?[]? args)=>throw new Exception("Unexpected repository call: "+target?.Name);
    }
    private sealed class TestEnvironment:IHostEnvironment
    {
        public string EnvironmentName{get;set;}="Test";public string ApplicationName{get;set;}="AttendanceImportChecks";
        public string ContentRootPath{get;set;}=Directory.GetCurrentDirectory();public IFileProvider ContentRootFileProvider{get;set;}=new NullFileProvider();
    }
}
