using System.Data;
using System.Globalization;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

/// <summary>Chuyển các cột dạng NN_LogDau/NN_LogCuoi của procedure sang danh sách ngày ổn định.</summary>
public static class BaoCaoTongHopLogChamCongThangMapper
{
    public static List<BaoCaoTongHopLogChamCongThangDto> Map(DataTable table, int thang, int nam)
    {
        int soNgay = DateTime.DaysInMonth(nam, thang);
        var ordinals = table.Columns.Cast<DataColumn>()
            .Select((column, index) => (column.ColumnName, index))
            .ToDictionary(item => item.ColumnName, item => item.index, StringComparer.OrdinalIgnoreCase);

        // Tên cột là hợp đồng procedure: kiểm tra đầy đủ trước khi đọc để báo rõ khi DB đổi schema.
        string[] fixedColumns = ["MaNhanVien", "HoTen", "MaBoPhan", "TenBoPhan", "MaCa", "TenCa"];
        foreach (string column in fixedColumns)
        {
            if (!ordinals.ContainsKey(column))
            {
                throw new InvalidOperationException($"Procedure sp_BaoCaoTongHopLogChamCongThang thiếu cột '{column}'.");
            }
        }

        var dayOrdinals = Enumerable.Range(1, soNgay).Select(day =>
        {
            string firstLogColumn = $"{day:D2}_LogDau";
            string lastLogColumn = $"{day:D2}_LogCuoi";
            return (
                Dau: ordinals.TryGetValue(firstLogColumn, out int dau) ? dau : Missing(firstLogColumn),
                Cuoi: ordinals.TryGetValue(lastLogColumn, out int cuoi) ? cuoi : Missing(lastLogColumn));
        }).ToArray();

        string? Text(DataRow row, int ordinal)
        {
            object value = row[ordinal];
            if (value is DBNull) return null;
            return value switch
            {
                DateTime dateTime => dateTime.ToString("yyyy-MM-dd'T'HH:mm:ss", CultureInfo.InvariantCulture),
                DateTimeOffset dateTimeOffset => dateTimeOffset.ToString("yyyy-MM-dd'T'HH:mm:ss.fffffffzzz", CultureInfo.InvariantCulture),
                TimeSpan time => time.ToString("c", CultureInfo.InvariantCulture),
                _ => Convert.ToString(value, CultureInfo.InvariantCulture)?.Trim()
            };
        }

        return table.Rows.Cast<DataRow>().Select(row => new BaoCaoTongHopLogChamCongThangDto
        {
            MaNhanVien = Text(row, ordinals["MaNhanVien"]),
            HoTen = Text(row, ordinals["HOTen"]),
            MaBoPhan = Text(row, ordinals["MaBoPhan"]),
            TenBoPhan = Text(row, ordinals["TenBoPhan"]),
            MaCa = Text(row, ordinals["MaCa"]),
            TenCa = Text(row, ordinals["TenCa"]),
            CacNgay = dayOrdinals.Select((columns, index) => new LogChamCongTheoNgayDto
            {
                NgayTrongThang = index + 1,
                LogDau = Text(row, columns.Dau),
                LogCuoi = Text(row, columns.Cuoi)
            }).ToList()
        }).ToList();
    }

    private static int Missing(string column) =>
        throw new InvalidOperationException($"Procedure sp_BaoCaoTongHopLogChamCongThang thiếu cột '{column}'.");
}
