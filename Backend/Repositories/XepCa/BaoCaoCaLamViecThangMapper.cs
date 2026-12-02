using System.Data.Common;
using System.Globalization;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public static class BaoCaoCaLamViecThangMapper
{
    public static async Task<BaoCaoCaLamViecThangDto> MapAsync(DbDataReader reader, int nam, int thang)
    {
        var report = BaoCaoCaLamViecThangDto.TaoKhungThang(nam, thang);
        var columns = Enumerable.Range(0, reader.FieldCount)
            .ToDictionary(reader.GetName, ordinal => ordinal, StringComparer.OrdinalIgnoreCase);
        // Resolve names rather than ordinals: STRING_AGG in the store need not order day columns.
        var dayColumns = report.CotNgay.Select(day =>
            columns[day.NgayTrongThang.ToString("D2", CultureInfo.InvariantCulture)]).ToArray();
        var tt = columns["TT"];
        var employee = columns["MaNhanVien"];
        var name = columns["HoTen"];
        var departmentCode = columns["MaBoPhan"];
        var department = columns["TenBoPhan"];
        var positionCode = columns["MaChucVu"];
        var position = columns["TenChucVu"];
        var actual = columns["SoNgayCongThucTe"];
        var standard = columns["SoNgayCongTieuChuan"];
        var leave = columns["SoNgayPhep"];
        var paid = columns["SoNgayCongHuongLuong"];

        string? Text(int ordinal) => reader.IsDBNull(ordinal) ? null
            : Convert.ToString(reader.GetValue(ordinal), CultureInfo.InvariantCulture)?.Trim();
        decimal? Number(int ordinal) => reader.IsDBNull(ordinal) ? null
            : Convert.ToDecimal(reader.GetValue(ordinal), CultureInfo.InvariantCulture);

        while (await reader.ReadAsync())
        {
            report.NhanVien.Add(new()
            {
                Tt = Convert.ToInt64(reader.GetValue(tt), CultureInfo.InvariantCulture),
                MaNhanVien = Text(employee),
                HoVaTen = Text(name),
                MaBoPhan = Text(departmentCode),
                BoPhan = Text(department),
                MaChucVu = Text(positionCode),
                ChucVu = Text(position),
                SoNgayCongThucTe = Number(actual),
                SoNgayCongTieuChuan = Number(standard),
                SoNgayPhep = Number(leave),
                SoNgayCongHuongLuong = Number(paid),
                CacNgay = dayColumns.Select((ordinal, index) => new OBaoCaoCaLamViecDto
                {
                    NgayTrongThang = index + 1,
                    GiaTri = Text(ordinal)
                }).ToList()
            });
        }
        return report;
    }
}
