SELECT Id,NgayLamViec,MaNhanVien,MaBoPhan,ThoiGianBatDau,ThoiGianKetThuc,ToanCa,MaLoaiNghiPhep,IsLocked
FROM dbo.PhanCongCa WITH (UPDLOCK,HOLDLOCK)
WHERE MaNhanVien=@Employee AND NgayLamViec>=@From AND NgayLamViec<@To
ORDER BY NgayLamViec,Id;
