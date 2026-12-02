-- Run once before deploying the batch allowance insert. Safe to rerun.
IF TYPE_ID(N'dbo.HopDongPhuCapList') IS NULL
    EXEC(N'CREATE TYPE dbo.HopDongPhuCapList AS TABLE
    (
        MaPhuCap char(5) NOT NULL PRIMARY KEY,
        SoTien decimal(18,2) NOT NULL,
        TyLe decimal(5,2) NULL,
        MucTinh int NULL,
        GhiChu nvarchar(max) NULL
    )');
