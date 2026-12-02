USE [HRMS];
GO

IF OBJECT_ID(N'dbo.BangChamCongNgay', N'U') IS NULL
    THROW 52100, N'Không tìm thấy dbo.BangChamCongNgay trong HRMS.', 1;
GO

DECLARE @TypeName sysname;

SELECT @TypeName = TYPE_NAME(c.user_type_id)
FROM sys.columns AS c
WHERE c.object_id = OBJECT_ID(N'dbo.BangChamCongNgay')
  AND c.name = N'NgayKiemTraLanCuoi';

IF @TypeName IS NULL
    THROW 52101, N'Không tìm thấy cột dbo.BangChamCongNgay.NgayKiemTraLanCuoi.', 1;

IF @TypeName = N'date'
    ALTER TABLE dbo.BangChamCongNgay
        ALTER COLUMN NgayKiemTraLanCuoi datetime2(3) NULL;
ELSE IF NOT EXISTS
(
    SELECT 1
    FROM sys.columns AS c
    WHERE c.object_id = OBJECT_ID(N'dbo.BangChamCongNgay')
      AND c.name = N'NgayKiemTraLanCuoi'
      AND TYPE_NAME(c.user_type_id) = N'datetime2'
      AND c.scale = 3
)
    THROW 52102, N'NgayKiemTraLanCuoi phải là date hoặc datetime2(3) trước khi migration.', 1;
GO
