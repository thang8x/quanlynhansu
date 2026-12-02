-- Review and run separately on an approved environment.
SET XACT_ABORT ON;

IF OBJECT_ID(N'dbo.NhanVienTangCa', N'U') IS NULL
    THROW 52600, N'OVERTIME_SCHEMA_REQUIRED', 1;

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID(N'dbo.NhanVienTangCa', N'U')
      AND name = N'ChamCongNgayId' AND system_type_id = TYPE_ID(N'bigint') AND is_nullable = 1
)
    THROW 52602, N'OVERTIME_NULLABLE_ATTENDANCE_REQUIRED', 1;

IF OBJECT_ID(N'dbo.NhanVienTangCaAudit', N'U') IS NOT NULL
    RETURN;

CREATE TABLE dbo.NhanVienTangCaAudit
(
    Id bigint IDENTITY NOT NULL CONSTRAINT PK_NhanVienTangCaAudit PRIMARY KEY,
    NhanVienTangCaId bigint NOT NULL,
    KyChamCongId bigint NOT NULL,
    NgayLamViec date NOT NULL,
    MaBoPhan char(2) NULL,
    HanhDong varchar(30) NOT NULL,
    TrangThaiTruoc nvarchar(20) NULL,
    TrangThaiSau nvarchar(20) NOT NULL,
    Version int NOT NULL,
    Actor nvarchar(20) NOT NULL,
    AtUtc datetime2(3) NOT NULL CONSTRAINT DF_NhanVienTangCaAudit_AtUtc DEFAULT SYSUTCDATETIME(),
    RequestKey uniqueidentifier NOT NULL,
    RequestHash binary(32) NOT NULL,
    CONSTRAINT UQ_NhanVienTangCaAudit_Retry UNIQUE (Actor, RequestKey),
    CONSTRAINT UQ_NhanVienTangCaAudit_Version UNIQUE (NhanVienTangCaId, Version)
);
