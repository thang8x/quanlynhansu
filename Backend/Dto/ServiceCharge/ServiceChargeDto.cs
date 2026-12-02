using HotChocolate.Types;

namespace HrmsApi.Dto.ServiceCharge;

/// <summary>Tháng và năm được lấy từ kỳ lương, các trường audit do backend ghi.</summary>
public sealed class ServiceChargeInput
{
    public long KyLuong { get; set; }
    public decimal? QuyScThangTruoc { get; set; }
    public decimal? QuyScThang { get; set; }
}

public sealed class ServiceChargeDto
{
    public long Id { get; set; }
    public long KyLuong { get; set; }
    public int Thang { get; set; }
    public int Nam { get; set; }
    public decimal? QuyScThangTruoc { get; set; }
    public decimal? QuyScThang { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? CreatedBy { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? CreatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? UpdatedAt { get; set; }
}

public sealed class ServiceChargeRunResult
{
    public int Result { get; set; }
    public string Msg { get; set; } = string.Empty;
}

/// <summary>Dữ liệu hiển thị lấy nguyên các thuộc tính của VwPhanBoServiceChargeNhanVien.</summary>
public sealed class ServiceChargeStaffDto
{
    public long Id { get; set; }
    public long ServiceChargeId { get; set; }
    public string MaNhanVien { get; set; } = string.Empty;
    public string Ho { get; set; } = string.Empty;
    public string TenDem { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    [GraphQLType(typeof(DateType))]
    public DateTime NgaySinh { get; set; }
    public string? Gender { get; set; }
    public string MaBoPhan { get; set; } = string.Empty;
    public string TenBoPhan { get; set; } = string.Empty;
    public string MaChucVu { get; set; } = string.Empty;
    public string TenChucVu { get; set; } = string.Empty;
    public decimal HeSoSC { get; set; }
    public decimal SoTienSC { get; set; }
}

public sealed class ServiceChargeStaffPage
{
    public List<ServiceChargeStaffDto> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public decimal TongTienSC { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}
