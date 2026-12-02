SELECT MaNhanVien,NgayLamViec,ThoiGianBatDau,ThoiGianKetThuc,TrangThai
FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
WHERE (NgayLamViec>=@Start AND NgayLamViec<@End)
   OR (ThoiGianBatDau<@End AND ThoiGianKetThuc>@Start);
