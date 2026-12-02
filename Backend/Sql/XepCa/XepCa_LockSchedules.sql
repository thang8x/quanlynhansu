-- Only confirmed schedules can be locked. The supplied unit of work owns the transaction.
UPDATE dbo.PhanCongCa WITH (UPDLOCK, HOLDLOCK)
SET TrangThai = '4', UpdatedAt = SYSDATETIME(), UpdatedBy = @User
WHERE NgayLamViec >= @TuNgay AND NgayLamViec < @DenNgay
  AND TrangThai = '3'
  AND (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan)
  AND (@MaNhanVien IS NULL OR MaNhanVien = @MaNhanVien);
SELECT @@ROWCOUNT;
