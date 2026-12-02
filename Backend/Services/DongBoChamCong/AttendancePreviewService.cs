using System.Security.Cryptography;
using HrmsApi.Common;
using HrmsApi.Dto.DongBoChamCong;
using Microsoft.Extensions.Options;
using C=HrmsApi.Constants.AttendanceSyncConstants;
namespace HrmsApi.Services.DongBoChamCong;

public sealed class AttendancePreviewService(IOptions<AttendanceImportOptions> options,ExcelAttendanceParser parser,AttendanceNormalizer normalizer)
{
    public async Task<AttendanceReadFile> ReadAsync(Stream source,string fileName,string profileId,int? device,CancellationToken ct)
    {
        if(!string.Equals(System.IO.Path.GetExtension(fileName),".xlsx",StringComparison.OrdinalIgnoreCase) || device is <=0)throw new BusinessException(C.FileInvalid);
        var matches=options.Value.Profiles.Where(p=>p.Id==profileId).ToList();
        if(matches.Count!=1)throw new BusinessException(C.ProfileInvalid);
        var profile=matches[0];AttendanceNormalizer.ValidateProfile(profile);
        using var memory=new MemoryStream();var buffer=new byte[81920];int read;
        while((read=await source.ReadAsync(buffer,ct))>0)
        {
            if(memory.Length+read>C.MaxFileBytes)throw new BusinessException(C.FileInvalid);
            await memory.WriteAsync(buffer.AsMemory(0,read),ct);
        }
        if(memory.Length<4 || System.IO.Path.GetFileName(fileName).Length>260)throw new BusinessException(C.FileInvalid);
        memory.Position=0;
        var rows=parser.Parse(memory,profile,ct);
        return new AttendanceReadFile {FileName=System.IO.Path.GetFileName(fileName),Size=memory.Length,
            Hash=Convert.ToHexString(SHA256.HashData(memory.GetBuffer().AsSpan(0, checked((int)memory.Length)))),Profile=profile,Rows=rows};
    }
    public async Task<AttendancePreview> PreviewAsync(Stream source,string fileName,string profileId,int? device,CancellationToken ct)
    {
        var file=await ReadAsync(source,fileName,profileId,device,ct);
        var profile=file.Profile;var rows=file.Rows;
        var result=new AttendancePreview { TimeZoneId=profile.TimeZoneId,FileHashSHA256=file.Hash,TongBanGhi=rows.Count };
        foreach(var raw in rows)
        {
            ct.ThrowIfCancellationRequested();var item=normalizer.Normalize(raw,profile,device);
            if(item.ErrorCode==null)result.SoDongHopLe++;
            else { result.SoDongLoi++;result.LoiTheoMa[item.ErrorCode]=result.LoiTheoMa.GetValueOrDefault(item.ErrorCode)+1; }
            if(result.Preview.Count<C.MaxPreviewRows)result.Preview.Add(item);
        }
        return result;
    }
}
