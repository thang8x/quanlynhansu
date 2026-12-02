UPDATE dbo.BHXHHoSoNhanVien
SET SoSoBHXH = @SoSoBHXH,
    MaSoThueCaNhan = @MaSoThueCaNhan,
    MaTheBHYT = @MaTheBHYT,
    MaNoiKhamChuaBenh = @MaNoiKhamChuaBenh,
    TenNoiKhamChuaBenh = @TenNoiKhamChuaBenh,
    NgayThamGiaCoQuan = @NgayThamGiaCoQuan,
    DangKyMoi = @DangKyMoi,
    CoQuanCapBaoHiemXaHoi = @CoQuanCapBaoHiemXaHoi,
    TinhThanhPho = @TinhThanhPho,
    NgayLapToKhai = @NgayLapToKhai,
    TrangThaiSo = CASE
        WHEN TrangThaiSo = N'CHOT_SO' OR NgayChotSoBHXH IS NOT NULL THEN N'CHOT_SO'
        WHEN @DangKyMoi = 1 THEN N'CAP_MOI'
        ELSE N'DIEU_CHINH'
    END,
    UpdatedAt = @Now,
    UpdatedBy = @Actor
WHERE MaNV = @MaNV;

SELECT @@ROWCOUNT;
