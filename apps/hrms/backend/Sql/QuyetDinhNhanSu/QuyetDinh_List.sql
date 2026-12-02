SELECT COUNT(*) AS TotalRecords FROM dbo.QuyetDinhNhanSu Q WHERE (@TrangThai IS NULL OR Q.TrangThai=@TrangThai)
 AND (@Keyword IS NULL OR Q.SoQuyetDinh LIKE N'%'+@Keyword+N'%' OR Q.TieuDe LIKE N'%'+@Keyword+N'%');
SELECT Q.Id,Q.SoQuyetDinh,Q.LoaiQuyetDinh,M.TenGiaTri AS TenLoaiQuyetDinh,Q.PhamViApDung,Q.CachXacDinhDoiTuong,
 Q.NgayQuyetDinh,Q.NgayHieuLuc,Q.TieuDe,Q.LyDo,Q.GhiChu,Q.TrangThai,Q.DaChotDanhSach,Q.NgayChotDanhSach,
 Q.NguoiDeXuat,Q.NgayDeXuat,Q.NguoiBanHanh,Q.NgayBanHanh,Q.CreatedBy,Q.CreatedAt,Q.UpdatedBy,Q.UpdatedAt,
 Q.RowVersion AS VersionBytes,(SELECT COUNT(*) FROM dbo.QuyetDinhNhanSuNhanVien N WHERE N.QuyetDinhId=Q.Id) AS SoNhanVien
FROM dbo.QuyetDinhNhanSu Q LEFT JOIN dbo.MasterCode M ON M.MaKey=Q.LoaiQuyetDinh
WHERE (@TrangThai IS NULL OR Q.TrangThai=@TrangThai) AND (@Keyword IS NULL OR Q.SoQuyetDinh LIKE N'%'+@Keyword+N'%' OR Q.TieuDe LIKE N'%'+@Keyword+N'%')
ORDER BY Q.Id DESC OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

SELECT DISTINCT N.QuyetDinhId,N.MaBoPhan,B.TenBoPhan FROM dbo.QuyetDinhNhanSuNhanVien N
LEFT JOIN dbo.BoPhan B ON B.MaBoPhan=N.MaBoPhan
JOIN(SELECT Q.Id FROM dbo.QuyetDinhNhanSu Q
 WHERE (@TrangThai IS NULL OR Q.TrangThai=@TrangThai) AND (@Keyword IS NULL OR Q.SoQuyetDinh LIKE N'%'+@Keyword+N'%' OR Q.TieuDe LIKE N'%'+@Keyword+N'%')
 ORDER BY Q.Id DESC OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY) P ON P.Id=N.QuyetDinhId;
