-- Validate the complete list before inserting any allowance.
IF EXISTS (
    SELECT 1 FROM (VALUES /*AllowanceCodes*/) AS p(MaPhuCap)
    WHERE NOT EXISTS (SELECT 1 FROM dbo.DanhMucPhuCap AS m WHERE m.MaPhuCap = p.MaPhuCap)
)
BEGIN
    SELECT 0;
    RETURN;
END;
INSERT dbo.HopDongLaoDongPhuCap
(MaHopDong, MaPhuCap, SoTien, TyLe, MucTinh, GhiChu, CreatedBy, CreatedDate, UpdatedBy, UpdatedDate, IsActive)
VALUES /*AllowanceValues*/;
SELECT @@ROWCOUNT;
