using HotChocolate.Types;

namespace HrmsApi.Dto.BaoHiemXaHoi;

public sealed class BHXHToKhaiInput
{
    public bool DangKyLanDau { get; init; }
    public string? SoSoBHXH { get; init; }
    public string? MaSoThueCaNhan { get; init; }
    public string? MaTheBHYT { get; init; }
    public string? MaNoiKhamChuaBenh { get; init; }
    public string? TenNoiKhamChuaBenh { get; init; }
    public DateOnly? NgayThamGiaCoQuan { get; init; }
    public string? CoQuanCapBaoHiemXaHoi { get; init; }
    public string? TinhThanhPho { get; init; }
    public DateOnly? NgayLapToKhai { get; init; }
}

public sealed record BHXHChotSoInput(DateOnly NgayChotSoBHXH, DateOnly? NgayNghiViec, string? SoQuyetDinh);

public sealed class BHXHHoSoDto
{
    public string MaNV { get; set; } = "";
    public string? HoTen { get; set; }
    public string? GioiTinh { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgaySinh { get; set; }
    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }
    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
    public string? SoDienThoai { get; set; }
    public string? DiaChiThuongTru { get; set; }
    public string? DiaChiLienHe { get; set; }
    [GraphQLIgnore]
    public string? CCCD { get; set; }
    [GraphQLIgnore]
    public string? Email { get; set; }
    [GraphQLIgnore]
    public string? TenDanToc { get; set; }

    public bool DangKyLanDau { get; set; }
    public string? SoSoBHXH { get; set; }
    public string? MaSoThueCaNhan { get; set; }
    public string? MaTheBHYT { get; set; }
    public string? MaNoiKhamChuaBenh { get; set; }
    public string? TenNoiKhamChuaBenh { get; set; }
    public string? CoQuanCapBaoHiemXaHoi { get; set; }
    public string? TinhThanhPho { get; set; }
    public string TrangThaiSo { get; set; } = "";
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayThamGiaCoQuan { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayLapToKhai { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayCapSo { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayChotSoBHXH { get; set; }
    [GraphQLType(typeof(DateType))]
    public DateTime? NgayNghiViec { get; set; }
    public string? SoQuyetDinh { get; set; }
    public DateTime? CreatedAt { get; set; }
    public string? CreatedBy { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
}

public sealed record BHXHHoSoPage(int PageIndex, int PageSize, long TotalRecords, IReadOnlyList<BHXHHoSoDto> Items);
