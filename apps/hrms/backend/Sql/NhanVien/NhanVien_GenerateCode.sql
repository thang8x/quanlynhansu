-- Reserve against both employees and reception records in the caller transaction.
DECLARE @ReceptionMax bigint, @EmployeeMax bigint, @NextCode bigint;
SELECT @ReceptionMax = ISNULL(MAX(TRY_CAST(MaNhanVien AS bigint)), 0)
FROM dbo.TiepNhanNhanSu WITH (UPDLOCK, HOLDLOCK);
SELECT @EmployeeMax = ISNULL(MAX(TRY_CAST(MaNhanVien AS bigint)), 0)
FROM dbo.NhanVien WITH (UPDLOCK, HOLDLOCK);
SET @NextCode = CASE WHEN @ReceptionMax > @EmployeeMax THEN @ReceptionMax ELSE @EmployeeMax END + 1;
IF @NextCode > 999999
    THROW 50001, 'NHAN_VIEN_CODE_EXHAUSTED', 1;
SELECT RIGHT('000000' + CAST(@NextCode AS varchar(6)), 6);
