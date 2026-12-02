DROP TABLE IF EXISTS #DecisionStage,#DecisionEmployee,#DecisionJob,#DecisionSalary,#OriginalSalary;
CREATE TABLE #DecisionStage(
 RowKind char(1) NOT NULL,MaNhanVien char(6) NOT NULL,NguonDoiTuong char(1) NULL,LyDoNgoaiLe nvarchar(500) NULL,
 MaBoPhanMoi char(2) NULL,MaChucVuMoi char(4) NULL,LoaiBienDong char(1) NULL,NgayHieuLuc date NULL,LyDo nvarchar(500) NULL,
 ThanhPhanLuongId bigint NULL,GiaTriCu decimal(18,2) NULL,CachTinhCu varchar(20) NULL,DonViGiaTriCu char(1) NULL,MucTinhHangMucCuId bigint NULL,
 GiaTriMoi decimal(18,2) NULL,CachTinhMoi varchar(20) NULL,DonViGiaTriMoi char(1) NULL,MucTinhHangMucMoiId bigint NULL,
 PhuongThuc char(1) NULL,TyLeDieuChinh decimal(9,4) NULL,NguonGiaTri char(1) NULL,LyDoDieuChinh nvarchar(500) NULL,NgayBatDau date NULL,NgayKetThuc date NULL);
