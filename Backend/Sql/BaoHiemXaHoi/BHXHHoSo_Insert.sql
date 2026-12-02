INSERT INTO dbo.BHXHHoSoNhanVien
(
    MaNV, SoSoBHXH, MaSoThueCaNhan, MaTheBHYT, MaNoiKhamChuaBenh, TenNoiKhamChuaBenh,
    NgayThamGiaCoQuan, TrangThaiSo, DangKyMoi, CoQuanCapBaoHiemXaHoi, TinhThanhPho, NgayLapToKhai,
    CreatedAt, CreatedBy
)
SELECT
    NV.MaNhanVien, @SoSoBHXH, @MaSoThueCaNhan, @MaTheBHYT, @MaNoiKhamChuaBenh, @TenNoiKhamChuaBenh,
    @NgayThamGiaCoQuan, CASE WHEN @DangKyMoi = 1 THEN N'CAP_MOI' ELSE N'DIEU_CHINH' END,
    @DangKyMoi, @CoQuanCapBaoHiemXaHoi, @TinhThanhPho, @NgayLapToKhai, @Now, @Actor
FROM dbo.NhanVien AS NV
WHERE NV.MaNhanVien = @MaNV;

SELECT @@ROWCOUNT;
