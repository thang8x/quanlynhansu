SELECT COUNT_BIG(*)
FROM dbo.BHXHHoSoNhanVien
WHERE @MaNV IS NULL OR MaNV = @MaNV;

SELECT
    RTRIM(H.MaNV) AS MaNV,
    H.SoSoBHXH, H.MaSoThueCaNhan, H.MaTheBHYT, H.MaNoiKhamChuaBenh, H.TenNoiKhamChuaBenh,
    H.NgayThamGiaCoQuan, H.DangKyMoi AS DangKyLanDau,
    RTRIM(H.CoQuanCapBaoHiemXaHoi) AS CoQuanCapBaoHiemXaHoi, RTRIM(H.TinhThanhPho) AS TinhThanhPho,
    H.NgayCapSo, H.NgayLapToKhai, H.NgayChotSoBHXH, H.NgayNghiViec, H.SoQuyetDinh,
    H.CreatedAt, H.CreatedBy, H.UpdatedAt, H.UpdatedBy,
    CASE
        WHEN H.TrangThaiSo = N'CHOT_SO' OR H.NgayChotSoBHXH IS NOT NULL THEN N'CHOT_SO'
        WHEN H.DangKyMoi = 1 THEN N'CAP_MOI'
        ELSE N'DIEU_CHINH'
    END AS TrangThaiSo,
    NULLIF(CONCAT_WS(N' ', NULLIF(RTRIM(NV.Ho), N''), NULLIF(RTRIM(NV.TenDem), N''), NULLIF(RTRIM(NV.Ten), N'')), N'') AS HoTen,
    RTRIM(NV.GioiTinh) AS GioiTinh, NV.NgaySinh, NV.SoDienThoai, NV.DiaChiThuongTru, NV.DiaChiLienHe,
    CASE WHEN @MaNV IS NOT NULL THEN NV.CCCD END AS CCCD,
    CASE WHEN @MaNV IS NOT NULL THEN NV.Email END AS Email,
    MC.TenGiaTri AS TenDanToc,
    RTRIM(CV.MaBoPhan) AS MaBoPhan, BP.TenBoPhan, RTRIM(CV.MaChucVu) AS MaChucVu, C.TenChucVu
FROM dbo.BHXHHoSoNhanVien AS H
LEFT JOIN dbo.NhanVien AS NV ON NV.MaNhanVien = H.MaNV
OUTER APPLY
(
    SELECT TOP (1) MaBoPhan, MaChucVu
    FROM dbo.NhanVienCongViec
    WHERE MaNhanVien = NV.MaNhanVien AND IsActive = 1
    ORDER BY MaBoPhan, MaChucVu
) AS CV
LEFT JOIN dbo.BoPhan AS BP ON BP.MaBoPhan = CV.MaBoPhan
LEFT JOIN dbo.ChucVu AS C ON C.MaChucVu = CV.MaChucVu
LEFT JOIN dbo.MasterCode AS MC ON @MaNV IS NOT NULL AND MC.MaKey = NV.DanToc
WHERE @MaNV IS NULL OR H.MaNV = @MaNV
ORDER BY H.MaNV
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
