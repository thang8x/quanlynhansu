SELECT MaNhanVien,NguonDoiTuong,LyDoNgoaiLe INTO #DecisionEmployee FROM #DecisionStage WHERE RowKind='N';
CREATE UNIQUE CLUSTERED INDEX IX_DecisionEmployee ON #DecisionEmployee(MaNhanVien);
SELECT MaNhanVien,MaBoPhanMoi,MaChucVuMoi,LoaiBienDong,NgayHieuLuc,LyDo INTO #DecisionJob FROM #DecisionStage WHERE RowKind='J';
SELECT MaNhanVien,ThanhPhanLuongId,GiaTriCu,CachTinhCu,DonViGiaTriCu,MucTinhHangMucCuId,GiaTriMoi,CachTinhMoi,DonViGiaTriMoi,MucTinhHangMucMoiId,PhuongThuc,TyLeDieuChinh,NguonGiaTri,LyDoDieuChinh,NgayBatDau,NgayKetThuc INTO #DecisionSalary FROM #DecisionStage WHERE RowKind='L';
IF EXISTS(SELECT 1 FROM #DecisionSalary L WHERE NOT EXISTS(SELECT 1 FROM dbo.ThanhPhanLuong T WHERE T.Id=L.ThanhPhanLuongId AND T.TrangThai=1)) THROW 51000,'QDNS_REFERENCE_INVALID',1;
IF EXISTS(SELECT 1 FROM dbo.QuyetDinhNhanSuApDung WHERE QuyetDinhId=@Id) THROW 51000,'QDNS_APPLIED',1;
IF EXISTS(SELECT 1 FROM #DecisionEmployee E WHERE NOT EXISTS(SELECT 1 FROM dbo.NhanVien N WHERE N.MaNhanVien=E.MaNhanVien)) THROW 51000,'QDNS_REFERENCE_INVALID',1;
IF EXISTS(SELECT 1 FROM #DecisionJob J WHERE (J.MaBoPhanMoi IS NOT NULL AND NOT EXISTS(SELECT 1 FROM dbo.BoPhan B WHERE B.MaBoPhan=J.MaBoPhanMoi))
 OR (J.MaChucVuMoi IS NOT NULL AND NOT EXISTS(SELECT 1 FROM dbo.ChucVu C WHERE C.MaChucVu=J.MaChucVuMoi AND C.MaBoPhan=J.MaBoPhanMoi))) THROW 51000,'QDNS_REFERENCE_INVALID',1;
-- Retain original salary snapshots for existing component/effective-date keys.
SELECT N.MaNhanVien,L.* INTO #OriginalSalary FROM dbo.QuyetDinhNhanSuChiTietLuong L JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.Id=L.QuyetDinhNhanSuNhanVienId WHERE N.QuyetDinhId=@Id;
CREATE CLUSTERED INDEX IX_DecisionOriginalSalary ON #OriginalSalary(MaNhanVien,ThanhPhanLuongId,NgayBatDau,Id);
UPDATE N SET NguonDoiTuong=E.NguonDoiTuong,LyDoNgoaiLe=E.LyDoNgoaiLe,UpdatedAt=SYSDATETIME()
FROM dbo.QuyetDinhNhanSuNhanVien N JOIN #DecisionEmployee E ON E.MaNhanVien=N.MaNhanVien WHERE N.QuyetDinhId=@Id;
INSERT dbo.QuyetDinhNhanSuNhanVien(QuyetDinhId,MaNhanVien,MaBoPhan,MaChucVu,NguonDoiTuong,TrangThai,LyDoNgoaiLe,CreatedAt)
SELECT @Id,E.MaNhanVien,J.MaBoPhan,J.MaChucVu,E.NguonDoiTuong,'P',E.LyDoNgoaiLe,SYSDATETIME()
FROM #DecisionEmployee E OUTER APPLY(SELECT TOP(1) MaBoPhan,MaChucVu FROM dbo.NhanVienCongViec C WHERE C.MaNhanVien=E.MaNhanVien AND IsActive=1 ORDER BY C.Id DESC) J
WHERE NOT EXISTS(SELECT 1 FROM dbo.QuyetDinhNhanSuNhanVien N WHERE N.QuyetDinhId=@Id AND N.MaNhanVien=E.MaNhanVien);
DELETE L FROM dbo.QuyetDinhNhanSuChiTietLuong L JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.Id=L.QuyetDinhNhanSuNhanVienId WHERE N.QuyetDinhId=@Id;
DELETE B FROM dbo.QuyetDinhNhanSuChiTietBoNhiem B JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.Id=B.QuyetDinhNhanSuNhanVienId WHERE N.QuyetDinhId=@Id;
DELETE N FROM dbo.QuyetDinhNhanSuNhanVien N WHERE N.QuyetDinhId=@Id AND NOT EXISTS(SELECT 1 FROM #DecisionEmployee E WHERE E.MaNhanVien=N.MaNhanVien);
INSERT dbo.QuyetDinhNhanSuChiTietBoNhiem(QuyetDinhNhanSuNhanVienId,MaBoPhanCu,MaBoPhanMoi,MaChucVuCu,MaChucVuMoi,LoaiBienDong,NgayHieuLuc,LyDo,CreatedAt)
SELECT N.Id,N.MaBoPhan,J.MaBoPhanMoi,N.MaChucVu,J.MaChucVuMoi,J.LoaiBienDong,J.NgayHieuLuc,J.LyDo,SYSDATETIME()
FROM #DecisionJob J JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.QuyetDinhId=@Id AND N.MaNhanVien=J.MaNhanVien;
INSERT dbo.QuyetDinhNhanSuChiTietLuong(QuyetDinhNhanSuNhanVienId,ThanhPhanLuongId,GiaTriCu,CachTinhCu,DonViGiaTriCu,MucTinhHangMucCuId,GiaTriMoi,CachTinhMoi,DonViGiaTriMoi,MucTinhHangMucMoiId,PhuongThuc,TyLeDieuChinh,NguonGiaTri,LyDoDieuChinh,NgayBatDau,NgayKetThuc,CreatedAt,CreatedBy)
SELECT N.Id,L.ThanhPhanLuongId,COALESCE(O.GiaTriCu,H.GiaTri,L.GiaTriCu),COALESCE(O.CachTinhCu,H.CachTinh,L.CachTinhCu),COALESCE(O.DonViGiaTriCu,H.DonViGiaTri,L.DonViGiaTriCu),CASE WHEN O.Id IS NOT NULL THEN O.MucTinhHangMucCuId WHEN H.Id IS NOT NULL THEN H.MucTinhHangMucId ELSE L.MucTinhHangMucCuId END,
 L.GiaTriMoi,L.CachTinhMoi,L.DonViGiaTriMoi,L.MucTinhHangMucMoiId,L.PhuongThuc,L.TyLeDieuChinh,L.NguonGiaTri,L.LyDoDieuChinh,L.NgayBatDau,L.NgayKetThuc,SYSDATETIME(),@User
FROM #DecisionSalary L JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.QuyetDinhId=@Id AND N.MaNhanVien=L.MaNhanVien
OUTER APPLY(SELECT TOP(1) S.* FROM #OriginalSalary S WHERE S.MaNhanVien=L.MaNhanVien AND S.ThanhPhanLuongId=L.ThanhPhanLuongId AND S.NgayBatDau=L.NgayBatDau ORDER BY S.Id DESC) O
OUTER APPLY(SELECT TOP(1) S.* FROM dbo.LichSuLuongNhanVien S WHERE O.Id IS NULL AND S.MaNhanVien=L.MaNhanVien AND S.ThanhPhanLuongId=L.ThanhPhanLuongId AND S.NgayBatDau<=L.NgayBatDau AND (S.NgayKetThuc IS NULL OR S.NgayKetThuc>=L.NgayBatDau) ORDER BY S.NgayBatDau DESC,S.Id DESC) H;
