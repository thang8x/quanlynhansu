SELECT COUNT_BIG(*)
FROM dbo.DoiSoatCongChiTiet AS ct
INNER JOIN dbo.DoiSoatCongNgoaiLe AS nl ON nl.MaChiTiet = ct.Id
WHERE ct.DoiSoatCongId = @DoiSoatCongId;

SELECT nl.MaNgoaiLe, nl.MaChiTiet, nl.MaQuyTac, nl.MaLoaiNgoaiLe, nl.MucDo,
       nl.GiaTriPhatHien, nl.NoiDung, nl.TrangThaiXuLy, nl.HuongXuLy, nl.LyDoXuLy,
       nl.NguoiXuLy, nl.NgayXuLy, nl.ChanChotCong, nl.RowVer
FROM dbo.DoiSoatCongChiTiet AS ct
INNER JOIN dbo.DoiSoatCongNgoaiLe AS nl ON nl.MaChiTiet = ct.Id
WHERE ct.DoiSoatCongId = @DoiSoatCongId
ORDER BY nl.MaNgoaiLe DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
