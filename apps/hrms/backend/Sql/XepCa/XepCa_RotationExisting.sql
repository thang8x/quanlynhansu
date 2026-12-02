SELECT RTRIM(pc.MaNhanVien) MaNhanVien,NULLIF(RTRIM(pc.MaNhanVienThaThe),'') MaNhanVienThaThe,
       pc.MaBoPhan,RTRIM(pc.MaCa) MaCa,pc.NgayLamViec,pc.ThoiGianBatDau,pc.ThoiGianKetThuc
FROM dbo.PhanCongCa pc WITH (UPDLOCK,HOLDLOCK)
WHERE pc.TrangThai<>'5' AND
(
    (pc.MaBoPhan=@MaBoPhan AND pc.NgayLamViec BETWEEN @TuNgay AND @DenNgay)
    OR
    ((pc.NgayLamViec BETWEEN @TuNgay AND @DenNgay
      OR (pc.ThoiGianBatDau<DATEADD(minute,60,DATEADD(day,2,CONVERT(datetime2,@DenNgay)))
     AND pc.ThoiGianKetThuc>DATEADD(minute,-60,CONVERT(datetime2,@TuNgay))))
     AND EXISTS(SELECT 1 FROM dbo.NhanVienCongViec j WITH (HOLDLOCK)
                WHERE j.MaNhanVien=pc.MaNhanVien
                  AND j.MaBoPhan=@MaBoPhan AND j.IsActive=1))
)
ORDER BY pc.NgayLamViec,pc.MaNhanVien;
