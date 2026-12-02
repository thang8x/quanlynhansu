namespace HrmsApi.Dto.XepCa;

public sealed class DuyetDonNghiPhepInput
{
    public long Id { get; set; }
}

public sealed class DuyetDonNghiPhepDto
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string TinhTrang { get; set; } = "";
    public string NguoiDuyetDon { get; set; } = "";
    public DateTime NgayDuyet { get; set; }
    public int SoPhanCongCapNhat { get; set; }
    public int SoPhanCongTaoMoi { get; set; }
}

// Repository snapshots; these types are not exposed in the GraphQL schema.
public sealed class LeaveApprovalRequest
{
    public long Id { get; set; }
    public string MaNhanVien { get; set; } = "";
    public string? MaBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public DateTime TuNgay { get; set; }
    public DateTime DenNgay { get; set; }
    public string LoaiNghiPhep { get; set; } = "";
    public string TinhTrang { get; set; } = "";
    public bool EmployeeExists { get; set; }
}

public sealed class LeaveApprovalSchedule
{
    public long Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public string? MaBoPhan { get; set; }
    public string MaCa { get; set; } = "";
    public string? MaLoaiNghiPhep { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public TimeSpan? GioBatDau { get; set; }
    public TimeSpan? GioKetThuc { get; set; }
    public bool QuaNgay { get; set; }
}

public sealed class LeaveApprovalChange
{
    public long? Id { get; set; }
    public DateTime NgayLamViec { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public bool ToanCa { get; set; }
    public DateTime? OriginalStart { get; set; }
    public DateTime? OriginalEnd { get; set; }
}
