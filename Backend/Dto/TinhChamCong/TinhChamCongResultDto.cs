namespace HrmsApi.Dto.TinhChamCong;

// These values are the procedure's output parameters, including on business failure.
public sealed record TinhChamCongResultDto(int Result, string Msg);
