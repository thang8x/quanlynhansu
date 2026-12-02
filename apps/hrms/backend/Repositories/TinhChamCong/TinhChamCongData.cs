using System.Data;
using HrmsApi.Common;
using HrmsApi.Constants;
using HrmsApi.Dto.TinhChamCong;
using Microsoft.Data.SqlClient;

namespace HrmsApi.Repositories.TinhChamCong;

public sealed class TinhChamCongData(IDbHelper db) : ITinhChamCongData
{
    public Task<TinhChamCongResultDto> TinhNgayAsync(TinhChamCongNgayInput input,
        CancellationToken cancellationToken = default) =>
        RunAsync(TinhChamCongConstants.NgayProcedure,
        [
            PeriodId(input.KyChamCongId),
            new("@NgayChamCong", SqlDbType.Date) { Value = input.NgayChamCong.Date }
        ], cancellationToken);

    public Task<TinhChamCongResultDto> TinhHangLoatAsync(TinhChamCongHangLoatInput input,
        CancellationToken cancellationToken = default) =>
        RunMonthAsync(input.KyChamCongId, cancellationToken);

    public async Task<TinhChamCongResultDto> ChamCongThangAsync(ChamCongThangInput input, string nguoiThucHien,
        CancellationToken cancellationToken = default)
    {
        // Older callers can still identify a period by month/year when that pair is unique.
        var periodId = input.KyChamCongId ?? await ResolvePeriodIdAsync(input, cancellationToken);
        // Use the database default for approval when the caller omits the filter.
        SqlParameter[] parameters =
        [
            PeriodId(periodId),
            new("@MaNhanVien", SqlDbType.Char, 6) { Value = (object?)input.MaNhanVien ?? DBNull.Value },
            new("@NguoiThucHien", SqlDbType.NVarChar, 20) { Value = nguoiThucHien }
        ];
        if (input.GiaTriDaDuyet is { } approval)
            parameters = [.. parameters, new("@GiaTriDaDuyet", SqlDbType.NVarChar, 20) { Value = approval }];

        return await RunAsync(TinhChamCongConstants.TongHopThangProcedure, parameters, cancellationToken);
    }

    private Task<TinhChamCongResultDto> RunMonthAsync(long periodId, CancellationToken ct) =>
        RunAsync(TinhChamCongConstants.ThangProcedure, [PeriodId(periodId)], ct);

    private async Task<TinhChamCongResultDto> RunAsync(string procedure, SqlParameter[] input, CancellationToken ct)
    {
        var result = new SqlParameter("@Result", SqlDbType.Int) { Direction = ParameterDirection.Output };
        var msg = new SqlParameter("@Msg", SqlDbType.NVarChar, 500) { Direction = ParameterDirection.Output };

        // Closing the reader populates OUTPUT parameters. Each procedure manages its own transactions.
        await db.ExecuteReaderAsync(procedure, async reader =>
        {
            while (await reader.NextResultAsync(ct)) { }
            return true;
        }, CommandType.StoredProcedure, [.. input, result, msg], cancellationToken: ct);

        if (result.Value is not int code || msg.Value is not string message)
        {
            throw new InvalidOperationException($"Procedure {procedure} did not set @Result and @Msg.");
        }

        return new(code, message);
    }

    private Task<long> ResolvePeriodIdAsync(ChamCongThangInput input, CancellationToken ct) =>
        db.ExecuteReaderAsync(
            "SELECT TOP (2) Id FROM dbo.KyChamCong WHERE Thang = @Thang AND Nam = @Nam ORDER BY Id;",
            async reader =>
            {
                if (!await reader.ReadAsync(ct))
                    throw new BusinessException("Không tìm thấy kỳ chấm công cho tháng đã chọn.");

                var id = reader.GetInt64(0);
                if (await reader.ReadAsync(ct))
                    throw new BusinessException("Có nhiều kỳ trong tháng đã chọn. Vui lòng gửi mã kỳ chấm công.");

                return id;
            },
            parameters:
            [
                new("@Thang", SqlDbType.Int) { Value = input.Thang },
                new("@Nam", SqlDbType.Int) { Value = input.Nam }
            ],
            cancellationToken: ct);

    private static SqlParameter PeriodId(long id) => new("@KyChamCongId", SqlDbType.BigInt) { Value = id };
}
