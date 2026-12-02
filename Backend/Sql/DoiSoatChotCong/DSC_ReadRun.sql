SELECT Id, KyChamCongId, RTRIM(MaBoPhan) AS MaBoPhan, PhamVi, LanChay, TrangThai,
       DataVersion, TongNhanVien, TongBatThuong, BatDauLuc, KetThucLuc, NguoiChay,
       DaChot, ChotLuc, NguoiChot, GhiChuChot
FROM dbo.DoiSoatCong
WHERE Id = @DoiSoatCongId;

SELECT MaQuyTacId, TrangThai, COUNT_BIG(*) AS SoLuong
FROM dbo.DoiSoatCongChiTiet
WHERE DoiSoatCongId = @DoiSoatCongId
GROUP BY MaQuyTacId, TrangThai
ORDER BY MaQuyTacId, TrangThai;
