namespace HrmsApi.Dto.DongBoChamCong;

public sealed class AttendanceInsertResult
{
    public string TrangThai {get;set;}="";
    public int TongBanGhi {get;set;}
    public int SoBanGhiMoi {get;set;}
    public int SoBanGhiTrung {get;set;}
    public int SoBanGhiLoi {get;set;}
    public int SoBanGhiChuaMapping {get;set;}
    public List<AttendanceInsertError> Loi {get;set;}=[];
}
public sealed record AttendanceInsertError(int Line,string MaLoi);
