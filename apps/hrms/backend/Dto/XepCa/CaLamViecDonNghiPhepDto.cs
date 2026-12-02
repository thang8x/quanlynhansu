namespace HrmsApi.Dto.XepCa;

public sealed class CaLamViecDonNghiPhepDto
{
    public string MaCa { get; set; } = "";
    public string? GioBatDau { get; set; }
    public string? GioKetThuc { get; set; }
    public bool? QuaDem { get; set; }
}
