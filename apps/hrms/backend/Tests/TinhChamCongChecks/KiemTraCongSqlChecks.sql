SET NOCOUNT ON;
DECLARE @Result int, @Msg nvarchar(500);
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTietCu WHERE KiemTraKyCongId = 7 AND MaLoi = 'E3')
    THROW 51900, 'Missing legacy history', 1;

EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 THROW 51901, @Msg, 1;
DECLARE @SummaryId bigint = (SELECT Id FROM dbo.KiemTraCongSummary WHERE KyChamCongId = 42);
DECLARE @DetailId bigint = (SELECT KiemTraKyCongDetailId FROM dbo.KiemTraCongChiTiet WHERE KiemTraKyCongId = @SummaryId);
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongSummary WHERE Id = @SummaryId AND SoCongKhongDat = 1
               AND SoCongCanBoSung = 1 AND SanSangChotCong = 1 AND KiemTraLanThu = 1)
    THROW 51902, 'Nonblocking late arrival did not permit close', 1;
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE KiemTraKyCongDetailId = @DetailId AND MaLoi = 'E2' AND ChanChotCong = 0)
    THROW 51903, 'Incorrect late rule', 1;

-- W3 has priority over the nonblocking late rule and must stop a direct close.
INSERT dbo.NhanVienNghiPhep VALUES ('NV0001','A','20261115','2026-11-16T08:00:00','2026-11-16T08:20:00');
BEGIN TRANSACTION;
EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT, @Mode='CLOSE';
IF @Result <> 0 OR @Msg NOT LIKE '%W3%' THROW 51904, 'Fresh approved leave did not block the close', 1;
ROLLBACK TRANSACTION;

EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 THROW 51905, @Msg, 1;
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE KiemTraKyCongDetailId = @DetailId AND MaCanhBao = 'W3' AND ChanChotCong = 1)
    THROW 51906, 'Blocking warning did not update the same detail row', 1;

DECLARE @Preview table (
    KyChamCongId bigint, TrangThaiKy char(1), SanSangChotCong bit, SoPhanCaThieuCong int,
    SoDongBiChan int, MaLyDo varchar(40), DanhSachMaChan nvarchar(4000), LyDo nvarchar(500)
);
INSERT @Preview
EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT, @Mode='PREVIEW';
IF NOT EXISTS (SELECT 1 FROM @Preview WHERE SanSangChotCong = 0 AND SoDongBiChan = 1 AND DanhSachMaChan = 'W3')
    THROW 51907, 'Preview differs from the saved check', 1;
IF (SELECT KiemTraLanThu FROM dbo.KiemTraCongSummary WHERE Id = @SummaryId) <> 2
    THROW 51908, 'Preview wrote a new check', 1;

UPDATE dbo.QuyTacKiemTraChotCong SET ChanChotCong = 0 WHERE MaQuyTac = 'W3';
BEGIN TRANSACTION;
EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT, @Mode='CLOSE';
IF @Result <> 1 THROW 51909, @Msg, 1;
ROLLBACK TRANSACTION;
IF (SELECT KiemTraLanThu FROM dbo.KiemTraCongSummary WHERE Id = @SummaryId) <> 2
    THROW 51910, 'Gate committed independently of its caller', 1;

UPDATE dbo.QuyTacKiemTraChotCong SET ChanChotCong = NULL WHERE MaQuyTac = 'W3';
EXEC dbo.sp_KiemTraCong_TheoKy 42, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 0 OR (SELECT KiemTraLanThu FROM dbo.KiemTraCongSummary WHERE Id = @SummaryId) <> 2
    THROW 51911, 'Bad configuration replaced the last valid run', 1;
-- This period was never checked, so live preview cannot authorize closing it.
DELETE FROM @Preview;
INSERT @Preview
EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT, @Mode='PREVIEW';
IF NOT EXISTS (SELECT 1 FROM @Preview WHERE MaLyDo = 'CAN_KIEM_TRA_LAI' AND SanSangChotCong = 0)
    THROW 51912, 'Preview allowed an unchecked period', 1;

EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 OR @Msg NOT LIKE N'%chưa có dữ liệu%'
    THROW 51913, 'Empty period must remain blocked', 1;

INSERT dbo.PhanCongCa VALUES
    (3,'20261117','NV0002','NIGHT','4','2026-11-17T22:00:00','2026-11-18T06:00:00'),
    (4,'20261117','NV0003','HC','4','2026-11-17T08:00:00','2026-11-17T16:00:00'),
    (5,'20261117','NV0005','HC','4','2026-11-17T08:00:00','2026-11-17T16:00:00');
INSERT dbo.BangTongHopCongNgay VALUES
    (11,43,'20261117',3,'NV0002','01','NIGHT','C',0,NULL,
     '2026-11-17T22:00:00','2026-11-18T07:01:00',0,0,0,'22:00','06:00',1),
    (12,43,'20261117',4,'NV0003','01','HC','1',0,'NP001',
     '2026-11-17T10:00:00','2026-11-17T16:00:00',120,0,0,'08:00','16:00',0),
    (13,43,'20261117',NULL,'NV0004','01',NULL,NULL,NULL,NULL,
     '2026-11-17T17:00:00','2026-11-17T18:00:00',NULL,NULL,0,NULL,NULL,NULL);
INSERT dbo.NhanVienNghiPhep VALUES ('NV0003','A','20261116','2026-11-17T08:00:00','2026-11-17T10:00:00');
INSERT dbo.NhanVienTangCa VALUES ('NV0004',NULL,NULL,'2026-11-17T17:00:00','2026-11-17T18:00:00');
EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 THROW 51914, @Msg, 1;
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE BangChamCongNgayId = 11 AND MaCanhBao = 'W4'
               AND ChanChotCong = 0 AND LoaiHinhLamViec = 'C')
    THROW 51915, 'Overnight end time did not produce the expected nonblocking W4', 1;
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE BangChamCongNgayId = 12 AND CongDat = 1 AND SoPhutTre = 0)
    THROW 51916, 'Approved partial leave did not remove late minutes for the excused portion', 1;
IF NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE BangChamCongNgayId = 13 AND MaCanhBao = 'W1')
    THROW 51917, 'Draft overtime incorrectly exempted unassigned logs', 1;
DELETE FROM @Preview;
INSERT @Preview
EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT, @Mode='PREVIEW';
IF NOT EXISTS (SELECT 1 FROM @Preview WHERE SoPhanCaThieuCong = 1 AND MaLyDo = 'THIEU_CONG_PHAN_CA')
    THROW 51918, 'Missing assignment was not reported', 1;

UPDATE dbo.NhanVienTangCa SET NgayDuyet = GETDATE(), SoPhutDuyet = 60 WHERE MaNhanVien = 'NV0004';
UPDATE dbo.PhanCongCa SET TrangThai = '5' WHERE Id = 5;
EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 OR NOT EXISTS (SELECT 1 FROM dbo.KiemTraCongChiTiet WHERE BangChamCongNgayId = 13
                             AND CongDat = 1 AND NoiDungQuyTac = N'N3')
    THROW 51919, 'Approved overtime covering both timestamps did not produce N3', 1;

-- A broken source must never replace the saved result.
DECLARE @LastRun int = (SELECT KiemTraLanThu FROM dbo.KiemTraCongSummary WHERE KyChamCongId = 43);
UPDATE dbo.BangTongHopCongNgay SET NgayChamCong = NULL WHERE Id = 12;
EXEC dbo.sp_KiemTraCong_TheoKy 43, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 0 OR (SELECT KiemTraLanThu FROM dbo.KiemTraCongSummary WHERE KyChamCongId = 43) <> @LastRun
    THROW 51920, 'Invalid source replaced the last good run', 1;

INSERT dbo.KyChamCong (Id, TuNgay, DenNgay, TrangThai) VALUES (44,'20261119','20261119','O');
INSERT dbo.PhanCongCa (Id, NgayLamViec, MaNhanVien, MaCa, TrangThai, ThoiGianBatDau, ThoiGianKetThuc)
SELECT v.Id, '20261119', v.MaNhanVien, 'HC', '4', '2026-11-19T08:00:00', '2026-11-19T16:00:00'
FROM (VALUES (21,'NV0021'), (22,'NV0022'), (23,'NV0023'), (24,'NV0024'), (25,'NV0025'), (26,'NV0026'), (27,'NV0027')) v(Id, MaNhanVien);
INSERT dbo.BangTongHopCongNgay (Id, KyChamCongId, NgayChamCong, BangPhanCaId, MaNhanVien, MaBoPhan, MaCa,
    LoaiHinhLamViec, ToanCa, NgayGioVaoThucTe, NgayGioRaThucTe, SoPhutVaoTre, SoPhutVeSom, NgayLe, GioBatDau, GioKetThuc)
SELECT v.Id, 44, '20261119', v.Id, p.MaNhanVien, '01', 'HC', '1', 1,
       v.GioVao, v.GioRa, v.Tre, v.Som, v.NgayLe, '08:00', '16:00'
FROM (VALUES
    (21, NULL, NULL, 0, 0, 0),
    (22, '2026-11-19T08:00:00', '2026-11-19T15:50:00', 0, 10, 0),
    (23, '2026-11-19T08:05:00', '2026-11-19T15:50:00', 5, 10, 0),
    (24, NULL, '2026-11-19T16:00:00', 0, 0, 0),
    (25, '2026-11-19T08:00:00', NULL, 0, 0, 0),
    (26, '2026-11-19T08:00:00', '2026-11-19T16:00:00', 0, 0, 1),
    (27, NULL, NULL, 0, 0, 0)
) v(Id, GioVao, GioRa, Tre, Som, NgayLe)
JOIN dbo.PhanCongCa p ON p.Id = v.Id;
INSERT dbo.NhanVienNghiPhep VALUES
    ('NV0027','A','20261118','2026-11-19T08:00:00','2026-11-19T12:00:00'),
    ('NV0027','A','20261118','2026-11-19T12:00:00','2026-11-19T16:00:00');

EXEC dbo.sp_KiemTraCong_TheoKy 44, 'tester', @Result=@Result OUTPUT, @Msg=@Msg OUTPUT;
IF @Result <> 1 THROW 51921, @Msg, 1;
IF EXISTS (
   SELECT v.Id, v.Expected
   FROM (VALUES (21,'E1'),(22,'E3'),(23,'E4'),(24,'E5'),(25,'E6'),(26,'W2'),(27,'N2')) v(Id, Expected)
   EXCEPT
   SELECT BangChamCongNgayId, CONVERT(varchar(2), NoiDungQuyTac)
   FROM dbo.KiemTraCongChiTiet WHERE BangChamCongNgayId BETWEEN 21 AND 27
)
    THROW 51922, 'One or more catalog rules did not match the expected result', 1;

PRINT 'PASS SQL migration, archived history, rule catalog, preview and transactional close gate';
GO
