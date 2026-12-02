CREATE OR ALTER PROCEDURE dbo.spTaoKyDoiSoatCong
    @MaBoPhan char(2),
    @Thang int,
    @Nam int,
    @Result int OUTPUT,
    @Msg nvarchar(100) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    SET @Result = -1;
    IF @MaBoPhan IS NULL OR RTRIM(@MaBoPhan) = ''
       OR @Thang IS NULL OR @Thang NOT BETWEEN 1 AND 12
       OR @Nam IS NULL OR @Nam NOT BETWEEN 1 AND 9999
    BEGIN
        SET @Msg = N'INVALID_INPUT';
        RETURN;
    END;

    DECLARE @OwnTransaction bit = CASE WHEN @@TRANCOUNT = 0 THEN 1 ELSE 0 END;
    DECLARE @KyChamCongId bigint, @NgayKhoa datetime2,
            @DoiSoatCongId bigint, @SoLanDangMo bigint, @LanChay int;

    BEGIN TRY
        IF @OwnTransaction = 1
            BEGIN TRANSACTION;
        ELSE
            SAVE TRANSACTION DSC_TaoKy;

        -- Serialize requests for this period until the scoped lookup and write finish.
        SELECT @KyChamCongId = Id, @NgayKhoa = NgayKhoa
        FROM dbo.KyChamCong WITH (UPDLOCK, HOLDLOCK)
        WHERE Nam = @Nam AND Thang = @Thang;

        IF @KyChamCongId IS NULL
            SET @Msg = N'KY_CHAM_CONG_NOT_FOUND';
        ELSE IF @NgayKhoa IS NOT NULL
            SET @Msg = N'KY_CHAM_CONG_DA_KHOA';
        ELSE IF NOT EXISTS (SELECT 1 FROM dbo.BoPhan WHERE MaBoPhan = @MaBoPhan)
            SET @Msg = N'BO_PHAN_NOT_FOUND';
        ELSE
        BEGIN
            SELECT @DoiSoatCongId = MAX(CASE WHEN DaChot = 0 AND TrangThai IN ('RUNNING', 'FAILED') THEN Id END),
                   @SoLanDangMo = COUNT_BIG(CASE WHEN DaChot = 0 AND TrangThai IN ('RUNNING', 'FAILED') THEN 1 END),
                   @LanChay = COALESCE(MAX(LanChay), 0) + 1
            FROM dbo.DoiSoatCong
            WHERE KyChamCongId = @KyChamCongId AND MaBoPhan = @MaBoPhan AND PhamVi = 'DEPARTMENT';

            IF @SoLanDangMo > 1
                SET @Msg = N'DUPLICATE_DOI_SOAT_KY';
            ELSE
            BEGIN
                IF @DoiSoatCongId IS NULL
                BEGIN
                    -- DataVersion starts at the legacy initial value for a newly created run header.
                    INSERT INTO dbo.DoiSoatCong (KyChamCongId, MaBoPhan, PhamVi, LanChay, TrangThai, DataVersion)
                    VALUES (@KyChamCongId, @MaBoPhan, 'DEPARTMENT', @LanChay, 'RUNNING', 1);
                END
                ELSE
                BEGIN
                    -- Use the selected primary key and recheck the state before touching the retry counter.
                    UPDATE dbo.DoiSoatCong
                    SET LanChay = @LanChay
                    WHERE Id = @DoiSoatCongId AND DaChot = 0 AND TrangThai IN ('RUNNING', 'FAILED');

                    IF @@ROWCOUNT <> 1
                        THROW 53201, N'DSC_RUN_STATE_CHANGED', 1;
                END;

                SET @Result = 0;
                SET @Msg = N'SAVE_DB_COMPLETE';
            END;
        END;

        IF @OwnTransaction = 1
            COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @OwnTransaction = 1 AND XACT_STATE() <> 0
            ROLLBACK TRANSACTION;
        ELSE IF @OwnTransaction = 0 AND XACT_STATE() = 1
            ROLLBACK TRANSACTION DSC_TaoKy;
        THROW;
    END CATCH;
END;
