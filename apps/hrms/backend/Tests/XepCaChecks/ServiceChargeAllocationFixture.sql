-- Fixture tối thiểu trên database riêng; không ghi dữ liệu nghiệp vụ HRMS.
IF DB_NAME() NOT LIKE 'HRMS_SC_Test_%' THROW 51000, N'Chỉ chạy trên database thử nghiệm.', 1;
SELECT TOP (0) * INTO dbo.ServiceChargeMaster FROM HRMS.dbo.ServiceChargeMaster;
SELECT TOP (0) * INTO dbo.ServiceChargeStaff FROM HRMS.dbo.ServiceChargeStaff;
CREATE TABLE dbo.NhanVien (MaNhanVien char(6), Ho nvarchar(20), TenDem nvarchar(60), Ten nvarchar(40), NgaySinh date, GioiTinh nchar(1));
CREATE TABLE dbo.BoPhan (MaBoPhan char(2), TenBoPhan nvarchar(100), ServiceCharge bit);
CREATE TABLE dbo.ChucVu (MaChucVu char(4), TenChucVu nvarchar(100));
CREATE TABLE dbo.BangTongHopCongThang (KyChamCongId bigint, MaNhanVien char(6), MaBoPhan char(2), MaChucVu char(4), SoNgayCongChuan decimal(10,2), TongSoNgayHuongLuong decimal(10,2));
CREATE TABLE dbo.HopDongLaoDong (Id bigint, MaNhanVien char(6), MaLoaiHopDong char(5), NgayBatDau date, NgayKetThuc date, NgayKyHopDong date);
INSERT dbo.ServiceChargeMaster(KyLuong,Thang,Nam,QuyScThangTruoc,QuyScThang,TrangThai)
VALUES(42,11,2026,50,100.01,'TEMPORATE');
INSERT dbo.NhanVien VALUES('SC0001',N'Nguyễn',N'Văn',N'An','1990-01-01','M'),('SC0002',N'Trần',N'Thị',N'Bình','1991-02-03','F');
INSERT dbo.BoPhan VALUES('SC',N'Bộ phận thử nghiệm',1);
INSERT dbo.ChucVu VALUES('TEST',N'Nhân viên');
INSERT dbo.BangTongHopCongThang VALUES(42,'SC0001','SC','TEST',26,26),(42,'SC0002','SC','TEST',26,26);
INSERT dbo.HopDongLaoDong VALUES(1,'SC0001','07002','2020-01-01',NULL,'2020-01-01'),(2,'SC0002','07002','2020-01-01',NULL,'2020-01-01');
GO
CREATE VIEW dbo.VwPhanBoServiceChargeNhanVien AS
SELECT s.Id,s.ServiceChargeId,s.MaNhanVien,n.Ho,n.TenDem,n.Ten,n.NgaySinh,
    CASE n.GioiTinh WHEN 'M' THEN N'Nam' WHEN 'F' THEN N'Nữ' END AS Gender,
    s.MaBoPhan,bp.TenBoPhan,s.MaChucVu,cv.TenChucVu,s.HeSoSC,s.SoTienSc
FROM dbo.ServiceChargeStaff s
INNER JOIN dbo.NhanVien n ON n.MaNhanVien=s.MaNhanVien
INNER JOIN dbo.BoPhan bp ON bp.MaBoPhan=s.MaBoPhan
INNER JOIN dbo.ChucVu cv ON cv.MaChucVu=s.MaChucVu;
