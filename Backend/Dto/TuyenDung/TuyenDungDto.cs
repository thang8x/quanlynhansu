namespace HrmsApi.Dto.TuyenDung;

public class TuyenDungDto
{
    public long Id { get; set; }
    public string? MaNhanVien { get; set; }
    public DateTime? NgayTiepNhanHoSo { get; set; }
    public DateTime? NgayTiepNhan { get; set; }
    public bool DaTaoHoSoNhanVien { get; set; }
    public DateTime? CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    public string Ho { get; set; } = string.Empty;
    public string TenDem { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string GioiTinh { get; set; } = string.Empty;
    public string? SoCCCD { set; get; }

    public DateTime? NgayCap { set; get; }

    public String? NoiCap { set; get; }
    public DateTime? NgaySinh { get; set; }
    public string? SoDienThoai { get; set; }
    public string? Email { get; set; }
    public decimal TongThuNhapThoaThuan { get; set; }
    public decimal LuongCoBan { get; set; }
    public decimal LuongThuViec { get; set; }
    public bool TiepNhan { get; set; }
    public string MaBoPhanDuKien { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVuDuKien { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public DateTime? NgayBatDauLamViec { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? GhiChu { get; set; }
    public DateTime? HodApprovedDate { get; set; }
    public string? HodApprovedBy { get; set; }
    public DateTime? HrApprovedDate { get; set; }
    public string? HrApprovedBy { get; set; }
    public DateTime? OwnerSignedDate { get; set; }
}

public enum TuyenDungStatus
{
    TuyenDung,
    TiepNhan,
    KhongTuyen,
    KhongNhanViec,
    DaNhanViec,
    DaTaoHoSoNhanVien = 6
}

public static class TuyenDungStatusMap
{
    public static string ToDb(this TuyenDungStatus value)
    {
        return value switch
        {
            TuyenDungStatus.TuyenDung => "1",
            TuyenDungStatus.TiepNhan => "2",
            TuyenDungStatus.KhongTuyen => "3",
            TuyenDungStatus.KhongNhanViec => "4",
            TuyenDungStatus.DaNhanViec => "5",
            TuyenDungStatus.DaTaoHoSoNhanVien => "6",
            _ => throw new ArgumentOutOfRangeException(nameof(value))
        };
    }

    public static TuyenDungStatus FromDb(string value)
    {
        return value switch
        {
            "1" => TuyenDungStatus.TuyenDung,
            "2" => TuyenDungStatus.TiepNhan,
            "3" => TuyenDungStatus.KhongTuyen,
            "4" => TuyenDungStatus.KhongNhanViec,
            "5" => TuyenDungStatus.DaNhanViec,
            "6" => TuyenDungStatus.DaTaoHoSoNhanVien,
            _ => throw new InvalidOperationException($"Trạng thái tuyển dụng không hợp lệ: {value}")
        };
    }
}

public class NhanVienSourceDetail
{
    public long TuyenDungId { get; set; }
    public string? MaNhanVien { get; set; }
    public string Ho { get; set; } = string.Empty;
    public string TenDem { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string GioiTinh { get; set; } = string.Empty;
    public string? SoDienThoai { get; set; }
    public string? Email { get; set; }

    public DateTime? NgaySinh { set; get; }

    public string? SoCCCD { set; get; }

    public DateTime? NgayCap { set; get; }

    public string? NoiCap { set; get; }
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public DateTime? NgayTiepNhan { get; set; }
    public DateTime? NgayBatDauLamViec { get; set; }
    public string TrangThai { get; set; } = string.Empty;
}

public class HopDongSourceDetail
{
    public long TuyenDungId { get; set; }
    public string? MaNhanVien { get; set; }
    public string HoTen { get; set; } = string.Empty;
    public string MaBoPhan { get; set; } = string.Empty;
    public string? TenBoPhan { get; set; }
    public string MaChucVu { get; set; } = string.Empty;
    public string? TenChucVu { get; set; }
    public DateTime? NgayBatDauLamViec { get; set; }
    public decimal TongThuNhapThoaThuan { get; set; }
    public decimal LuongCoBan { get; set; }
    public decimal LuongThuViec { get; set; }
    public string TrangThai { get; set; } = string.Empty;
}
