-- New, separate attendance publication model, selected by the user.
-- Review/deploy after migration 001. No FK into personnel or assignment tables.
SET XACT_ABORT ON;
BEGIN TRY
 BEGIN TRANSACTION;
 IF OBJECT_ID('dbo.ThongBaoQuanTriAudit','U') IS NULL OR OBJECT_ID('dbo.PhanCongCa','U') IS NULL OR COL_LENGTH('dbo.NhanVien','Email') IS NULL THROW 51090,N'Notification runtime and attendance schema required.',1;
 IF OBJECT_ID('dbo.ThongBaoLichCongPhatHanh','U') IS NULL
 CREATE TABLE dbo.ThongBaoLichCongPhatHanh(Id bigint IDENTITY PRIMARY KEY,MaBoPhan char(2) NOT NULL,TuNgay date NOT NULL,DenNgay date NOT NULL,
 CONSTRAINT UQ_ThongBaoPublicationPeriod UNIQUE(MaBoPhan,TuNgay,DenNgay),CHECK(DenNgay>=TuNgay));
 IF OBJECT_ID('dbo.ThongBaoLichCongPhienBan','U') IS NULL
 CREATE TABLE dbo.ThongBaoLichCongPhienBan(Id bigint IDENTITY PRIMARY KEY,PhatHanhId bigint NOT NULL REFERENCES dbo.ThongBaoLichCongPhatHanh(Id),
 PhienBan int NOT NULL,DotGuiId bigint NOT NULL REFERENCES dbo.ThongBaoDotGui(Id),MauId bigint NOT NULL REFERENCES dbo.ThongBaoMau(Id),
 RequestKey varchar(200) NOT NULL UNIQUE,RecipientSnapshotJson nvarchar(max) NOT NULL CHECK(ISJSON(RecipientSnapshotJson)=1),SkipSnapshotJson nvarchar(max) NULL,
 SoThongBao int NOT NULL DEFAULT 0,SoBoQua int NOT NULL DEFAULT 0,NguoiPhatHanh nvarchar(100) NOT NULL,PublishedAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME(),FinishedAt datetime2(3) NULL,
 CONSTRAINT UQ_ThongBaoPublicationVersion UNIQUE(PhatHanhId,PhienBan));
 IF OBJECT_ID('dbo.ThongBaoLichCongCaSnapshot','U') IS NULL
 CREATE TABLE dbo.ThongBaoLichCongCaSnapshot(VersionId bigint NOT NULL REFERENCES dbo.ThongBaoLichCongPhienBan(Id),
 MaNhanVien char(6) NOT NULL,Id bigint NOT NULL,NgayLamViec date NOT NULL,MaCa char(5) NOT NULL,ThoiGianBatDau datetime NOT NULL,ThoiGianKetThuc datetime NOT NULL,
 CONSTRAINT PK_ThongBaoLichCongCaSnapshot PRIMARY KEY(VersionId,MaNhanVien,NgayLamViec,Id));
EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_PreparePublication
 @MaBoPhan char(2),@TuNgay date,@DenNgay date,@MauId bigint,@Actor nvarchar(100),@RequestKey varchar(200),@Global bit,@AllowedDepartment nvarchar(100)=NULL
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF @@TRANCOUNT=0 THROW 51030,N''Caller transaction required.'',1;
 IF ISNULL(@Global,0)<>1 AND (@AllowedDepartment IS NULL OR @AllowedDepartment<>@MaBoPhan) THROW 51030,N''Publication department forbidden.'',1;
 IF @TuNgay IS NULL OR @DenNgay IS NULL OR @TuNgay>@DenNgay OR DATEDIFF(day,@TuNgay,@DenNgay)>30 OR YEAR(@TuNgay)<2000
 OR NULLIF(@RequestKey,'''') IS NULL OR NULLIF(@Actor,N'''') IS NULL THROW 51030,N''Invalid publication input.'',1;
 DECLARE @PublicationId bigint,@VersionId bigint,@Version int,@DotGuiId bigint,@TenBoPhan nvarchar(200),@Subject nvarchar(300),@Html nvarchar(max);
 SELECT @VersionId=Id FROM dbo.ThongBaoLichCongPhienBan WITH(UPDLOCK,HOLDLOCK) WHERE RequestKey=@RequestKey;
 IF @VersionId IS NOT NULL
 BEGIN
  IF NOT EXISTS(SELECT 1 FROM dbo.ThongBaoLichCongPhienBan v JOIN dbo.ThongBaoLichCongPhatHanh p ON p.Id=v.PhatHanhId
   WHERE v.Id=@VersionId AND p.MaBoPhan=@MaBoPhan AND p.TuNgay=@TuNgay AND p.DenNgay=@DenNgay AND v.MauId=@MauId)
   THROW 51032,N''Request key conflict.'',1;
  SELECT CAST(NULL AS varchar(6)) MaNhanVien,CAST(NULL AS nvarchar(200)) HoTen,CAST(NULL AS nvarchar(320)) Email WHERE 1=0;
  SELECT p.Id PublicationId,v.Id VersionId,v.PhienBan,v.DotGuiId,v.MauId,p.TuNgay,p.DenNgay,p.MaBoPhan,v.SoThongBao,v.SoBoQua,CAST(1 AS bit) Replay
   FROM dbo.ThongBaoLichCongPhienBan v JOIN dbo.ThongBaoLichCongPhatHanh p ON p.Id=v.PhatHanhId WHERE v.Id=@VersionId;
  RETURN;
 END;
 SELECT @TenBoPhan=TenBoPhan FROM dbo.BoPhan WITH(HOLDLOCK) WHERE MaBoPhan=@MaBoPhan;
 IF @TenBoPhan IS NULL THROW 51030,N''Department not found.'',1;
 SELECT @Subject=TieuDe,@Html=NoiDung FROM dbo.ThongBaoMau WITH(HOLDLOCK) WHERE Id=@MauId AND IsActive=1 AND MaKenh=''EMAIL'';
 IF @Subject IS NULL OR @Html IS NULL THROW 51030,N''Email template required.'',1;
 SELECT TOP(31001) Id,NgayLamViec,RTRIM(MaNhanVien) MaNhanVien,RTRIM(MaCa) MaCa,ThoiGianBatDau,ThoiGianKetThuc,IsLocked
 INTO #PublicationSchedules FROM dbo.PhanCongCa WITH(UPDLOCK,HOLDLOCK)
 WHERE MaBoPhan=@MaBoPhan AND NgayLamViec>=@TuNgay AND NgayLamViec<=@DenNgay AND TrangThai<>''5''
 ORDER BY NgayLamViec,MaNhanVien,Id;
 IF NOT EXISTS(SELECT 1 FROM #PublicationSchedules) THROW 51031,N''No schedules to publish.'',1;
 IF (SELECT COUNT(*) FROM #PublicationSchedules)>31000 THROW 51031,N''Publication schedule limit exceeded.'',1;
 -- Existing DuyetPhanCongCaTheoTuan marks IsLocked=1. Publication is a separate explicit command.
 IF EXISTS(SELECT 1 FROM #PublicationSchedules s WHERE IsLocked=0 AND NOT EXISTS(SELECT 1 FROM dbo.CaLamViec c WHERE c.MaCa=s.MaCa AND c.LoaiHinhLamViec=''1'' AND c.KyHieuCa=''D'')) THROW 51031,N''Schedules must be approved first.'',1;
 SELECT DISTINCT s.MaNhanVien,COALESCE(LTRIM(RTRIM(CONCAT(n.Ho,N'' '',NULLIF(n.TenDem,N''''),N'' '',n.Ten))),s.MaNhanVien) HoTen,n.Email
 INTO #PublicationRecipients FROM #PublicationSchedules s LEFT JOIN dbo.NhanVien n WITH(HOLDLOCK) ON n.MaNhanVien=s.MaNhanVien;
 IF (SELECT COUNT(*) FROM #PublicationRecipients)>1000 THROW 51031,N''Publication recipient limit exceeded.'',1;
 SELECT @PublicationId=Id FROM dbo.ThongBaoLichCongPhatHanh WITH(UPDLOCK,HOLDLOCK) WHERE MaBoPhan=@MaBoPhan AND TuNgay=@TuNgay AND DenNgay=@DenNgay;
 IF @PublicationId IS NULL
 BEGIN
  INSERT dbo.ThongBaoLichCongPhatHanh(MaBoPhan,TuNgay,DenNgay)VALUES(@MaBoPhan,@TuNgay,@DenNgay);
  SET @PublicationId=SCOPE_IDENTITY();
 END;
 SELECT @Version=ISNULL(MAX(PhienBan),0)+1 FROM dbo.ThongBaoLichCongPhienBan WITH(UPDLOCK,HOLDLOCK) WHERE PhatHanhId=@PublicationId;
 INSERT dbo.ThongBaoDotGui(MaDotGui,LoaiNghiepVu,MaThamChieu,PhienBanNghiepVu,TieuDe,Thang,Nam,MaBoPhan,NguoiTao,PublishedAt)
 VALUES(CONCAT(''LICH_CONG:'',@PublicationId,'':'',@Version),''LICH_CONG'',CONVERT(nvarchar(100),@PublicationId),CONVERT(nvarchar(50),@Version),N''Published attendance schedule'',MONTH(@TuNgay),YEAR(@TuNgay),@MaBoPhan,@Actor,SYSUTCDATETIME());
 SET @DotGuiId=SCOPE_IDENTITY();
 DECLARE @Recipients nvarchar(max)=(SELECT MaNhanVien,HoTen,Email FROM #PublicationRecipients ORDER BY MaNhanVien FOR JSON PATH);
 INSERT dbo.ThongBaoLichCongPhienBan(PhatHanhId,PhienBan,DotGuiId,MauId,RequestKey,RecipientSnapshotJson,NguoiPhatHanh)
 VALUES(@PublicationId,@Version,@DotGuiId,@MauId,@RequestKey,@Recipients,@Actor);
 SET @VersionId=SCOPE_IDENTITY();
 INSERT dbo.ThongBaoLichCongCaSnapshot(VersionId,MaNhanVien,Id,NgayLamViec,MaCa,ThoiGianBatDau,ThoiGianKetThuc)
 SELECT @VersionId,MaNhanVien,Id,NgayLamViec,MaCa,ThoiGianBatDau,ThoiGianKetThuc FROM #PublicationSchedules;
 SELECT MaNhanVien,HoTen,Email FROM #PublicationRecipients ORDER BY MaNhanVien;
 SELECT @PublicationId PublicationId,@VersionId VersionId,@Version PhienBan,@DotGuiId DotGuiId,@MauId MauId,@TuNgay TuNgay,@DenNgay DenNgay,@MaBoPhan MaBoPhan,
 @TenBoPhan TenBoPhan,@Subject SubjectTemplate,@Html HtmlTemplate,CAST(0 AS bit) Replay;
END;';
EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_FinishPublication @VersionId bigint,@Rows nvarchar(max),@Skips nvarchar(max),@MaxRetry int
AS
BEGIN
 SET NOCOUNT ON; SET XACT_ABORT ON;
 IF @@TRANCOUNT=0 OR ISJSON(@Rows)<>1 OR ISJSON(@Skips)<>1 OR @MaxRetry NOT BETWEEN 0 AND 20 OR DATALENGTH(@Rows)>8388608 THROW 51033,N''Invalid publication payload.'',1;
 DECLARE @DotGuiId bigint,@MauId bigint,@PublicationId bigint,@Version int,@ExpectedRecipients int;
 SELECT @DotGuiId=DotGuiId,@MauId=MauId,@PublicationId=PhatHanhId,@Version=PhienBan,@ExpectedRecipients=(SELECT COUNT(*) FROM OPENJSON(v.RecipientSnapshotJson))
 FROM dbo.ThongBaoLichCongPhienBan v WITH(UPDLOCK,HOLDLOCK) WHERE Id=@VersionId AND FinishedAt IS NULL;
 IF @DotGuiId IS NULL THROW 51033,N''Publication is not open.'',1;
 CREATE TABLE #PublicationEmails(MaNhanVien nvarchar(100) PRIMARY KEY,Recipient nvarchar(320),RecipientName nvarchar(200),Subject nvarchar(300),Html nvarchar(max),IdempotencyKey varchar(200) UNIQUE);
 INSERT #PublicationEmails SELECT MaNhanVien,Recipient,RecipientName,Subject,Html,[Key] FROM OPENJSON(@Rows) WITH
 (MaNhanVien nvarchar(100),Recipient nvarchar(320),RecipientName nvarchar(200),Subject nvarchar(300),Html nvarchar(max),[Key] varchar(200));
 IF (SELECT COUNT(*) FROM #PublicationEmails)+(SELECT COUNT(*) FROM OPENJSON(@Skips))<>@ExpectedRecipients THROW 51033,N''Incomplete publication recipients.'',1;
 IF EXISTS(SELECT 1 FROM #PublicationEmails e WHERE NULLIF(e.Recipient,N'''') IS NULL OR NULLIF(e.Subject,N'''') IS NULL OR NULLIF(e.Html,N'''') IS NULL OR NOT EXISTS
 (SELECT 1 FROM dbo.ThongBaoLichCongPhienBan v CROSS APPLY OPENJSON(v.RecipientSnapshotJson) WITH(MaNhanVien nvarchar(100),Email nvarchar(320)) r
 WHERE v.Id=@VersionId AND r.MaNhanVien=e.MaNhanVien AND r.Email=e.Recipient)) THROW 51033,N''Recipient snapshot mismatch.'',1;
 INSERT dbo.ThongBaoOutbox(DotGuiId,MauId,MaNhanVien,MaKenh,DiaChiNguoiNhan,TenNguoiNhan,TieuDe,NoiDung,LoaiNghiepVu,MaThamChieu,PhienBanNghiepVu,IdempotencyKey,MaxRetry)
 SELECT @DotGuiId,@MauId,MaNhanVien,''EMAIL'',Recipient,RecipientName,Subject,Html,''LICH_CONG'',CONVERT(nvarchar(100),@PublicationId),CONVERT(nvarchar(50),@Version),IdempotencyKey,@MaxRetry FROM #PublicationEmails;
 DECLARE @Count int=@@ROWCOUNT,@Skipped int=(SELECT COUNT(*) FROM OPENJSON(@Skips));
 UPDATE dbo.ThongBaoLichCongPhienBan SET SoThongBao=@Count,SoBoQua=@Skipped,SkipSnapshotJson=@Skips,FinishedAt=SYSUTCDATETIME() WHERE Id=@VersionId;
 UPDATE dbo.ThongBaoDotGui SET TrangThai=CASE WHEN @Count=0 THEN ''COMPLETED'' ELSE ''PENDING'' END,TongNguoiNhan=@Count,CompletedAt=CASE WHEN @Count=0 THEN SYSUTCDATETIME() END WHERE Id=@DotGuiId;
END;';
EXEC sys.sp_executesql N'CREATE OR ALTER PROCEDURE dbo.SpThongBao_GetPublication @PublicationId bigint,@Version int,@Global bit=0,@MaBoPhan nvarchar(100)=NULL,@MaNhanVien nvarchar(100)=NULL
AS
BEGIN
 SET NOCOUNT ON;
 DECLARE @VersionId bigint;
 SELECT @VersionId=v.Id FROM dbo.ThongBaoLichCongPhienBan v JOIN dbo.ThongBaoLichCongPhatHanh p ON p.Id=v.PhatHanhId
 WHERE p.Id=@PublicationId AND v.PhienBan=@Version AND v.FinishedAt IS NOT NULL AND
 (@Global=1 OR (@MaBoPhan IS NOT NULL AND p.MaBoPhan=@MaBoPhan) OR (@MaNhanVien IS NOT NULL AND EXISTS(SELECT 1 FROM dbo.ThongBaoLichCongCaSnapshot j WHERE j.VersionId=v.Id AND j.MaNhanVien=@MaNhanVien)));
 SELECT p.Id PublicationId,v.Id VersionId,v.PhienBan,v.DotGuiId,v.MauId,p.TuNgay,p.DenNgay,p.MaBoPhan,v.SoThongBao,v.SoBoQua,CAST(0 AS bit) Replay
 FROM dbo.ThongBaoLichCongPhienBan v JOIN dbo.ThongBaoLichCongPhatHanh p ON p.Id=v.PhatHanhId WHERE v.Id=@VersionId;
 IF @MaNhanVien IS NOT NULL
 SELECT Id,RTRIM(MaNhanVien) MaNhanVien,RTRIM(MaCa) MaCa,NgayLamViec,ThoiGianBatDau,ThoiGianKetThuc FROM dbo.ThongBaoLichCongCaSnapshot
 WHERE VersionId=@VersionId AND MaNhanVien=@MaNhanVien ORDER BY NgayLamViec,Id;
 ELSE
 SELECT Id,RTRIM(MaNhanVien) MaNhanVien,RTRIM(MaCa) MaCa,NgayLamViec,ThoiGianBatDau,ThoiGianKetThuc FROM dbo.ThongBaoLichCongCaSnapshot
 WHERE VersionId=@VersionId ORDER BY NgayLamViec,Id;
END;';
COMMIT; END TRY BEGIN CATCH IF @@TRANCOUNT>0 ROLLBACK; THROW; END CATCH;
