UPDATE dbo.PhanCongCa SET
    NgayLamViec=@NgayLamViec,MaCa=@MaCa,
    ThoiGianBatDau=@ThoiGianBatDau,ThoiGianKetThuc=@ThoiGianKetThuc,
    GioCongChuan=@GioCongChuan,HeSoCa=@HeSoCa,
    ToanCa=@ToanCa,GhiChu=@GhiChu,NguonPhanCong=@NguonPhanCong,
    UpdatedAt=SYSDATETIME(),UpdatedBy=@User
WHERE Id=@Id AND NgayLamViec=@OriginalDate AND MaNhanVien=@MaNhanVien
AND TrangThai <> @Cancelled;
