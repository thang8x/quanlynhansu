SELECT f.Id,RTRIM(f.MaNhanVien) MaNhanVien,RTRIM(f.MaCa) MaCa,f.NgayBatDau,f.NgayKetThuc,
       NULLIF(RTRIM(f.NhanVienThayTheUuTienId),'') NhanVienThayTheUuTienId
FROM dbo.CaCoDinhNhanVien f WITH (HOLDLOCK)
WHERE f.TrangThai=1 AND f.NgayBatDau<=@DenNgay AND (f.NgayKetThuc IS NULL OR f.NgayKetThuc>=@TuNgay)
  AND EXISTS(SELECT 1 FROM dbo.NhanVienCongViec j WITH (HOLDLOCK)
             WHERE j.MaNhanVien=f.MaNhanVien AND j.MaBoPhan=@MaBoPhan AND j.IsActive=1)
ORDER BY f.MaNhanVien,f.NgayBatDau,f.Id;
