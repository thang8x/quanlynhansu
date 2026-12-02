namespace HrmsApi.Dto.XepCa;

public sealed class SwapLeaveRow
{
    public string MaNhanVien { get; set; } = string.Empty;
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
}

public sealed class SwapDemandRow
{
    public int Id { get; set; }
    public string MaPhongBan { get; set; } = string.Empty;
    public string MaCa { get; set; } = string.Empty;
    public DateTime? NgayApDung { get; set; }
    public int? ThuTrongTuan { get; set; }
    public int SoLuongToiThieu { get; set; }
    public int SoLuongToiDa { get; set; }
}
