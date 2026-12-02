IF EXISTS (
    SELECT 1 FROM dbo.CauHinhPhuCapChucVu
    WHERE Id <> @Id
      AND MaBoPhan = @MaBoPhan
      AND MaChucVu = @MaChucVu
      AND MaPhuCap = @MaPhuCap
      AND NgayHieuLuc = @NgayHieuLuc
)
BEGIN
    SELECT 0;
    RETURN;
END;

UPDATE dbo.CauHinhPhuCapChucVu
SET MaBoPhan = @MaBoPhan,
    MaChucVu = @MaChucVu,
    MaPhuCap = @MaPhuCap,
    LoaiApDung = @LoaiApDung,
    SoTien = @SoTien,
    TyLe = @TyLe,
    MucTinh = @MucTinh,
    BatBuoc = @BatBuoc,
    IsActive = @IsActive,
    NgayHieuLuc = @NgayHieuLuc,
    NgayHetHieuLuc = @NgayHetHieuLuc,
    GhiChu = @GhiChu,
    UpdatedBy = @User,
    UpdatedAt = SYSUTCDATETIME()
WHERE Id = @Id;
SELECT @@ROWCOUNT;
