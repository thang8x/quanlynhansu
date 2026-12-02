namespace HrmsApi.Dto.XepCa;

[HotChocolate.GraphQLName("TaoNhanVienNghiPhepInput")]
public sealed class NhanVienNghiPhepInput
{
    public string MaNhanVien { get; set; } = string.Empty;
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string LyDoNghi { get; set; } = string.Empty;
    public string LoaiNghiPhep { get; set; } = string.Empty;
}

public sealed class NhanVienNghiPhepDto
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public DateTime NgayDangKyLichNghi { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string LyDoNghi { get; set; } = string.Empty;
    public string LoaiNghiPhep { get; set; } = string.Empty;
    public decimal SoNgayNghi { get; set; }
    public string TinhTrang { get; set; } = string.Empty;
    public int SoPhanCongCapNhat { get; set; }
    [HotChocolate.GraphQLIgnore] public string? Message { get; set; }
}
