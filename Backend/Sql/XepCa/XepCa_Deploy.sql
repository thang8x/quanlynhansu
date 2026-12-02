/* Deploy manually before enabling assignment/swap writes. Targets the verified current
   schema: char(5) MaCa, non-identity bigint IDs, partitioned PhanCongCa.
   No foreign keys; no partition maintenance. Take a backup and review existing duplicates. */
SET XACT_ABORT ON;
BEGIN TRANSACTION;
IF COLUMNPROPERTY(OBJECT_ID('dbo.PhanCongCa'),'Id','IsIdentity')<>0
 OR COLUMNPROPERTY(OBJECT_ID('dbo.YeuCauDoiCa'),'Id','IsIdentity')<>0
 THROW 51000,'Schema mismatch: this deployment targets non-identity XepCa IDs',1;
DECLARE @Next bigint, @Sql nvarchar(max);
IF OBJECT_ID('dbo.XepCa_PhanCongCaSequence','SO') IS NULL
BEGIN
 SELECT @Next=ISNULL(MAX(Id),0)+1 FROM dbo.PhanCongCa WITH (TABLOCKX,HOLDLOCK);
 SET @Sql=N'CREATE SEQUENCE dbo.XepCa_PhanCongCaSequence AS bigint START WITH '+CONVERT(nvarchar(30),@Next)+N' INCREMENT BY 1';
 EXEC sys.sp_executesql @Sql;
END;
IF OBJECT_ID('dbo.XepCa_YeuCauDoiCaSequence','SO') IS NULL
BEGIN
 SELECT @Next=ISNULL(MAX(Id),0)+1 FROM dbo.YeuCauDoiCa WITH (TABLOCKX,HOLDLOCK);
 SET @Sql=N'CREATE SEQUENCE dbo.XepCa_YeuCauDoiCaSequence AS bigint START WITH '+CONVERT(nvarchar(30),@Next)+N' INCREMENT BY 1';
 EXEC sys.sp_executesql @Sql;
END;
-- An unfiltered unique index blocks assigning again after cancellation; preserve its name.
IF EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.PhanCongCa') AND name='UX_PhanCongCa_NhanVien_Ngay' AND has_filter=0)
 DROP INDEX UX_PhanCongCa_NhanVien_Ngay ON dbo.PhanCongCa;
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.PhanCongCa') AND name='UX_PhanCongCa_NhanVien_Ngay')
 CREATE UNIQUE INDEX UX_PhanCongCa_NhanVien_Ngay ON dbo.PhanCongCa(MaNhanVien,NgayLamViec) WHERE TrangThai<>'5';
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.LichLamViecMau') AND name='UX_LichLamViecMau_MaMau_Thu')
 CREATE UNIQUE INDEX UX_LichLamViecMau_MaMau_Thu ON dbo.LichLamViecMau(MaMau,ThuTrongTuan);
COMMIT;
