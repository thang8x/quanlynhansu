-- Chạy cùng 002_KiemTraCong_TheoKy.sql trong đợt chuyển sang schema kiểm tra công mới.
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET ANSI_PADDING ON;
SET ANSI_WARNINGS ON;
SET CONCAT_NULL_YIELDS_NULL ON;
SET ARITHABORT ON;
SET NUMERIC_ROUNDABORT OFF;
SET XACT_ABORT ON;

BEGIN TRY
    BEGIN TRANSACTION;

    IF OBJECT_ID(N'dbo.KiemTraCongChiTietCu', N'U') IS NULL
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM sys.foreign_keys
            WHERE parent_object_id = OBJECT_ID(N'dbo.KiemTraCongChiTiet')
              AND referenced_object_id = OBJECT_ID(N'dbo.KiemTraCong')
        )
            THROW 51100, N'Không xác định được khóa ngoại của lịch sử kiểm tra công.', 1;

        IF EXISTS (SELECT 1 FROM dbo.KiemTraCongSummary WITH (TABLOCKX, HOLDLOCK))
            THROW 51101, N'Bảng tổng hợp mới đã có dữ liệu. Cần đối chiếu ID trước khi chuyển lịch sử.', 1;

        SELECT * INTO dbo.KiemTraCongChiTietCu
        FROM dbo.KiemTraCongChiTiet WITH (TABLOCKX, HOLDLOCK);

        CREATE UNIQUE CLUSTERED INDEX IX_KiemTraCongChiTietCu_Id
            ON dbo.KiemTraCongChiTietCu(KiemTraKyCongDetailId);
        CREATE INDEX IX_KiemTraCongChiTietCu_Ky
            ON dbo.KiemTraCongChiTietCu(KiemTraKyCongId, NgayChamCong, KiemTraKyCongDetailId);

        -- Dùng DELETE để giữ bộ đếm IDENTITY và tránh cấp lại ID đã có trong lịch sử.
        DELETE FROM dbo.KiemTraCongChiTiet;
        DECLARE @DropLegacyFk nvarchar(max);
        SELECT @DropLegacyFk = N'ALTER TABLE dbo.KiemTraCongChiTiet DROP CONSTRAINT ' + QUOTENAME(name)
        FROM sys.foreign_keys
        WHERE parent_object_id = OBJECT_ID(N'dbo.KiemTraCongChiTiet')
          AND referenced_object_id = OBJECT_ID(N'dbo.KiemTraCong');

        EXEC sys.sp_executesql @DropLegacyFk;
        ALTER TABLE dbo.KiemTraCongChiTiet WITH CHECK ADD CONSTRAINT FK_KiemTraCongChiTiet_Summary
            FOREIGN KEY (KiemTraKyCongId) REFERENCES dbo.KiemTraCongSummary(Id);

        -- Lưu nội dung quy tắc, cờ chặn và loại hình làm việc tại thời điểm kiểm tra.
        ALTER TABLE dbo.KiemTraCongChiTiet ADD
            LoaiHinhLamViec char(1) NULL,
            ChanChotCong bit NULL,
            NoiDungQuyTac nvarchar(max) NULL;
    END;

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.KiemTraCongSummary')
                   AND name = N'UX_KiemTraCongSummary_Ky')
        CREATE UNIQUE INDEX UX_KiemTraCongSummary_Ky ON dbo.KiemTraCongSummary(KyChamCongId);

    IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.KiemTraCongChiTiet')
                   AND name = N'UX_KiemTraCongChiTiet_Nguon')
        CREATE UNIQUE INDEX UX_KiemTraCongChiTiet_Nguon
            ON dbo.KiemTraCongChiTiet(KiemTraKyCongId, BangChamCongNgayId)
            WHERE KiemTraKyCongId IS NOT NULL AND BangChamCongNgayId IS NOT NULL;

    IF OBJECT_ID(N'dbo.KiemTraCongSummarySequence', N'SO') IS NULL
    BEGIN
        DECLARE @Start bigint;
        SELECT @Start = ISNULL(MAX(Id), 0) + 1
        FROM (
            SELECT Id FROM dbo.KiemTraCongSummary
            UNION ALL SELECT KiemTraKyCongId FROM dbo.KiemTraCong
        ) ids;
        DECLARE @CreateSequence nvarchar(200) = CONCAT(
            N'CREATE SEQUENCE dbo.KiemTraCongSummarySequence AS bigint START WITH ', @Start, N' INCREMENT BY 1');
        EXEC sys.sp_executesql @CreateSequence;
    END;

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
