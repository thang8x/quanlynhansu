SELECT Q.Id,Q.SoQuyetDinh,Q.LoaiQuyetDinh,M.TenGiaTri AS TenLoaiQuyetDinh,Q.PhamViApDung,Q.CachXacDinhDoiTuong,
 Q.NgayQuyetDinh,Q.NgayHieuLuc,Q.TieuDe,Q.LyDo,Q.GhiChu,Q.TrangThai,Q.DaChotDanhSach,Q.NgayChotDanhSach,
 Q.NguoiDeXuat,Q.NgayDeXuat,Q.NguoiBanHanh,Q.NgayBanHanh,Q.CreatedBy,Q.CreatedAt,Q.UpdatedBy,Q.UpdatedAt,
 Q.RowVersion AS VersionBytes,
 (SELECT COUNT(*) FROM dbo.QuyetDinhNhanSuNhanVien N WHERE N.QuyetDinhId=Q.Id) AS SoNhanVien
FROM dbo.QuyetDinhNhanSu Q __LOCK__
LEFT JOIN dbo.MasterCode M ON M.MaKey=Q.LoaiQuyetDinh
WHERE Q.Id=@Id;
SELECT N.Id,N.MaNhanVien,LTRIM(RTRIM(CONCAT(V.Ho,N' ',NULLIF(V.TenDem,N''),N' ',V.Ten))) AS HoTen,
 N.MaBoPhan,B.TenBoPhan,N.MaChucVu,C.TenChucVu,N.NguonDoiTuong,N.TrangThai,N.LyDoNgoaiLe
FROM dbo.QuyetDinhNhanSuNhanVien N LEFT JOIN dbo.NhanVien V ON V.MaNhanVien=N.MaNhanVien
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan=N.MaBoPhan LEFT JOIN dbo.ChucVu C ON C.MaChucVu=N.MaChucVu
WHERE N.QuyetDinhId=@Id ORDER BY N.Id;
SELECT A.*,B.TenBoPhan AS TenBoPhanCu,B1.TenBoPhan AS TenBoPhanMoi,C.TenChucVu AS TenChucVuCu,C1.TenChucVu AS TenChucVuMoi
FROM dbo.QuyetDinhNhanSuChiTietBoNhiem A JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.Id=A.QuyetDinhNhanSuNhanVienId
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan=A.MaBoPhanCu LEFT JOIN dbo.BoPhan B1 ON B1.MaBoPhan=A.MaBoPhanMoi
LEFT JOIN dbo.ChucVu C ON C.MaChucVu=A.MaChucVuCu LEFT JOIN dbo.ChucVu C1 ON C1.MaChucVu=A.MaChucVuMoi
WHERE N.QuyetDinhId=@Id ORDER BY A.Id;
SELECT A.*,T.TinhDongBHXH,T.MaThanhPhan AS MaThanhPhanLuong,T.TenThanhPhan AS TenThanhPhanLuong FROM dbo.QuyetDinhNhanSuChiTietLuong A LEFT JOIN dbo.ThanhPhanLuong T ON T.Id=A.ThanhPhanLuongId JOIN dbo.QuyetDinhNhanSuNhanVien N ON N.Id=A.QuyetDinhNhanSuNhanVienId WHERE N.QuyetDinhId=@Id ORDER BY A.Id;
