IF EXISTS (
    SELECT 1 FROM dbo.CauHinhPhuCapChucVu
    WHERE MaBoPhan = @MaBoPhan
      AND MaChucVu = @MaChucVu
      AND MaPhuCap = @MaPhuCap
      AND NgayHieuLuc = @NgayHieuLuc
)
BEGIN
    SELECT 0;
    RETURN;
END;

INSERT INTO dbo.CauHinhPhuCapChucVu
(
    MaBoPhan, MaChucVu, MaPhuCap, LoaiApDung, SoTien, TyLe, MucTinh,
    BatBuoc, IsActive, NgayHieuLuc, NgayHetHieuLuc, GhiChu,
    CreatedBy, CreatedAt
)
VALUES
(
    @MaBoPhan, @MaChucVu, @MaPhuCap, @LoaiApDung, @SoTien, @TyLe, @MucTinh,
    @BatBuoc, @IsActive, @NgayHieuLuc, @NgayHetHieuLuc, @GhiChu,
    @User, SYSUTCDATETIME()
);
DECLARE @Id bigint = CAST(SCOPE_IDENTITY() AS bigint);
SELECT @Id;
