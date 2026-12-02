IF NOT EXISTS (SELECT 1 FROM dbo.DanhMucPhuCap WITH (UPDLOCK, HOLDLOCK) WHERE MaPhuCap = @MaPhuCap)
BEGIN
    SELECT 0;
    RETURN;
END;
-- Protect contract references, including databases without a foreign key.
IF OBJECT_ID(N'dbo.HopDongLaoDongPhuCap', N'U') IS NOT NULL
BEGIN
    IF EXISTS (SELECT 1 FROM dbo.HopDongLaoDongPhuCap WITH (UPDLOCK, HOLDLOCK) WHERE MaPhuCap = @MaPhuCap)
        THROW 50011, 'DELETE_CONFLICT', 1;
END;
DELETE FROM dbo.DanhMucPhuCap WHERE MaPhuCap = @MaPhuCap;
SELECT @@ROWCOUNT;
