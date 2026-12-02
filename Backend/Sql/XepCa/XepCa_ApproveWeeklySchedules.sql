UPDATE pc WITH (UPDLOCK, HOLDLOCK)
SET IsLocked = 1, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
FROM dbo.PhanCongCa AS pc
WHERE pc.NgayLamViec >= @TuNgay AND pc.NgayLamViec < @DenNgay
  AND pc.IsLocked = 0
  AND pc.TrangThai <> '5'
  AND (@MaBoPhan IS NULL OR pc.MaBoPhan = @MaBoPhan)
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.CaLamViec AS ca
      WHERE ca.MaCa = pc.MaCa
        AND ca.LoaiHinhLamViec = '1'
        AND ca.KyHieuCa = 'D'
  );
SELECT @@ROWCOUNT;