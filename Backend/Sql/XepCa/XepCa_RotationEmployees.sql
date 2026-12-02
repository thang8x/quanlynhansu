-- Department lock serializes concurrent Phase-1 generation for this department.
IF NOT EXISTS (SELECT 1 FROM dbo.BoPhan WITH (UPDLOCK,HOLDLOCK) WHERE MaBoPhan=@MaBoPhan)
    THROW 51000,'XEPCA_ROTATION_DEPARTMENT_NOT_FOUND',1;
SELECT nv.MaNhanVien, job.MaChucVu, nv.NgayNghiViec,
    (SELECT COUNT(*) FROM dbo.PhanCongCa pc WITH (HOLDLOCK)
     WHERE pc.MaNhanVien=nv.MaNhanVien
       AND pc.NgayLamViec>=DATEADD(day,-28,@TuNgay) AND pc.NgayLamViec<@TuNgay
       AND pc.TrangThai<>'5' AND pc.MaCa<>'DO000' AND pc.ThoiGianKetThuc>pc.ThoiGianBatDau) SoCaTruocDo
FROM dbo.NhanVien nv WITH (UPDLOCK,HOLDLOCK)
CROSS APPLY
(
    SELECT TOP(1) j.MaBoPhan,j.MaChucVu
    FROM dbo.NhanVienCongViec j WITH (HOLDLOCK)
    WHERE j.MaNhanVien=nv.MaNhanVien AND j.IsActive=1
    ORDER BY j.Id DESC
) job
WHERE nv.TrangThaiNhanVien=@ActiveStatus AND job.MaBoPhan=@MaBoPhan
  AND (nv.NgayNghiViec IS NULL OR nv.NgayNghiViec>@TuNgay)
  AND (SELECT COUNT(*) FROM dbo.NhanVienCongViec j WHERE j.MaNhanVien=nv.MaNhanVien AND j.IsActive=1)=1
ORDER BY nv.MaNhanVien;
