using HotChocolate.Types;

namespace HrmsApi.Dto.KyLuong;

public sealed class KyLuongInput
{
    public short Nam { get; set; }
    public byte Thang { get; set; }
    public long KyChamCongId { get; set; }
    public string TienTe { get; set; } = "VND";
}

public sealed class KyLuongDto
{
    public long Id { get; set; }
    public short Nam { get; set; }
    public byte Thang { get; set; }
    public long KyChamCongId { get; set; }
    public string TienTe { get; set; } = string.Empty;
    public string TinhTrang { get; set; } = string.Empty;
    public int LanTinhLuongThu { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime NgayTinhLuongGanNhat { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayChotLuong { get; set; }
    public string? NguoiChotLuong { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayDuyetLuong { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime? NgayChuyenLuong { get; set; }
    [GraphQLType(typeof(LocalDateTimeType))]
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
}
