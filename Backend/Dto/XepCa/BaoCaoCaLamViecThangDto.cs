namespace HrmsApi.Dto.XepCa;

/// <summary>Stable GraphQL shape for a monthly report with a variable number of day columns.</summary>
public sealed class BaoCaoCaLamViecThangDto
{
    public int Nam { get; set; }
    public int Thang { get; set; }
    public int SoNgayTrongThang { get; set; }
    public List<CotNgayBaoCaoCaDto> CotNgay { get; set; } = [];
    public List<DongBaoCaoCaLamViecDto> NhanVien { get; set; } = [];

    public static BaoCaoCaLamViecThangDto TaoKhungThang(int nam, int thang)
    {
        int days = DateTime.DaysInMonth(nam, thang);
        return new()
        {
            Nam = nam,
            Thang = thang,
            SoNgayTrongThang = days,
            CotNgay = Enumerable.Range(1, days).Select(day => new CotNgayBaoCaoCaDto
            {
                NgayTrongThang = day,
                Ngay = new DateTime(nam, thang, day)
            }).ToList()
        };
    }
}

public sealed class CotNgayBaoCaoCaDto
{
    public int NgayTrongThang { get; set; }
    public DateTime Ngay { get; set; }
}

public sealed class DongBaoCaoCaLamViecDto
{
    public long Tt { get; set; }
    public string? MaNhanVien { get; set; }
    public string? HoVaTen { get; set; }
    public string? MaBoPhan { get; set; }
    public string? BoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? ChucVu { get; set; }
    public List<OBaoCaoCaLamViecDto> CacNgay { get; set; } = [];
    public int Al { set; get; } = 0;
    public int Do { set; get; } = 0;
    public int Ph { set; get; } = 0;
    public int Cl { set; get; } = 0;

    public int Ul { set; get; } = 0;
    public decimal? SoNgayCongThucTe { get; set; }
    public decimal? SoNgayCongTieuChuan { get; set; }
    public decimal? SoNgayPhep { get; set; }
    public decimal? SoNgayCongHuongLuong { get; set; }
}

public sealed class OBaoCaoCaLamViecDto
{
    public int NgayTrongThang { get; set; }
    public string? GiaTri { get; set; }
}
