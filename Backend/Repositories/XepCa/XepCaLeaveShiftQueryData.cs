using System.Data;
using HrmsApi.Dto.XepCa;

namespace HrmsApi.Repositories.XepCa;

public sealed partial class XepCaData
{
    public Task<List<CaLamViecDonNghiPhepDto>> GetCaLamViecDonNghiPhepAsync(string maNhanVien, DateTime ngay, string? maBoPhan) =>
        db.ExecuteQueryAsync<CaLamViecDonNghiPhepDto>(Sql("LeaveFormShift"), parameters:
        [
            Parameter("@MaNhanVien", SqlDbType.Char, maNhanVien, 6),
            Parameter("@Ngay", SqlDbType.Date, ngay.Date),
            Parameter("@MaBoPhan", SqlDbType.Char, maBoPhan, 2)
        ]);
}
