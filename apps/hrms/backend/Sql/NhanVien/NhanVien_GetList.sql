SELECT
    NV.CreatedAt, NV.CreatedBy, NV.UpdatedAt, NV.UpdatedBy,
    NV.MaNhanVien,
    NV.Ho,
    NV.TenDem,
    NV.Ten,
    LTRIM(RTRIM(
        CONCAT(
            NV.Ho, N' ',
            NULLIF(NV.TenDem, N''), N' ',
            NV.Ten
        )
    )) AS HoTen,

    NV.GioiTinh,
    NV.NgaySinh,

    NV.DanToc,
    MC_DanToc.TenGiaTri AS TenDanToc,

    NV.TonGiao,
    MC_TonGiao.TenGiaTri AS TenTonGiao,

    NV.NoiSinh,
    MC_NoiSinh.TenGiaTri AS TenNoiSinh,

    NV.DiaChiThuongTru,
    NV.DiaChiLienHe,
    NV.Email,
    NV.SoDienThoai,

    NV.TrinhDoHocVan,
    MC_TrinhDoHocVan.TenGiaTri AS TenTrinhDoHocVan,

    NV.TrinhDoChuyenMon,
    MC_TrinhDoChuyenMon.TenGiaTri AS TenTrinhDoChuyenMon,

    NV.CCCD,
    NV.NgayCap,

    NV.NoiCap,
    MC_NoiCap.TenGiaTri AS TenNoiCap,

    NV.NgayTuyenDung,
    NV.SoTaiKhoanNganHang,

    NV.NganHang,
    MC_NganHang.TenGiaTri AS TenNganHang,

    NV.SoBaoHiemXaHoi,
    NV.MaSoThueCaNhan,
    NV.NgayCapMaSo,
    NV.SoNguoiPhuThuoc,
    NV.TrangThaiNhanVien,
    NV.NgayNghiViec,

    CVC.MaBoPhan,
    BP.TenBoPhan,
    CVC.MaChucVu,
    CV.TenChucVu

FROM NhanVien NV

OUTER APPLY
(
    SELECT TOP (1)
        NVCV.MaBoPhan,
        NVCV.MaChucVu
    FROM NhanVienCongViec NVCV
    WHERE NVCV.MaNhanVien = NV.MaNhanVien
      AND NVCV.IsActive = 1

    -- Deployment constraint guarantees one active job per employee.
) CVC

LEFT JOIN BoPhan BP
    ON BP.MaBoPhan = CVC.MaBoPhan

LEFT JOIN ChucVu CV
    ON CV.MaChucVu = CVC.MaChucVu

LEFT JOIN MasterCode MC_DanToc
    ON MC_DanToc.MaKey = NV.DanToc

LEFT JOIN MasterCode MC_TonGiao
    ON MC_TonGiao.MaKey = NV.TonGiao

LEFT JOIN MasterCode MC_NoiSinh
    ON MC_NoiSinh.MaKey = NV.NoiSinh

LEFT JOIN MasterCode MC_TrinhDoHocVan
    ON MC_TrinhDoHocVan.MaKey = NV.TrinhDoHocVan

LEFT JOIN MasterCode MC_TrinhDoChuyenMon
    ON MC_TrinhDoChuyenMon.MaKey = NV.TrinhDoChuyenMon

LEFT JOIN MasterCode MC_NoiCap
    ON MC_NoiCap.MaKey = NV.NoiCap

LEFT JOIN MasterCode MC_NganHang
    ON MC_NganHang.MaKey = NV.NganHang

WHERE (@MaBoPhan IS NULL OR CVC.MaBoPhan = @MaBoPhan)
AND
(
       @Keyword IS NULL
    OR LTRIM(RTRIM(@Keyword)) = N''
    OR NV.MaNhanVien LIKE N'%' + @Keyword + N'%'
    OR NV.Ho LIKE N'%' + @Keyword + N'%'
    OR NV.TenDem LIKE N'%' + @Keyword + N'%'
    OR NV.Ten LIKE N'%' + @Keyword + N'%'
    OR CONCAT(NV.Ho, N' ', NV.TenDem, N' ', NV.Ten)
        LIKE N'%' + @Keyword + N'%'
    OR NV.CCCD LIKE N'%' + @Keyword + N'%'
    OR NV.SoDienThoai LIKE N'%' + @Keyword + N'%'
    OR NV.Email LIKE N'%' + @Keyword + N'%'
    OR BP.TenBoPhan LIKE N'%' + @Keyword + N'%'
    OR CV.TenChucVu LIKE N'%' + @Keyword + N'%'
)

ORDER BY CVC.MaBoPhan, NV.MaNhanVien DESC;
