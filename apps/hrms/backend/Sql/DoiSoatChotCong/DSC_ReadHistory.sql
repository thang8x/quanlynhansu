-- MaKy is the reconciliation run ID. Large before/after payloads are excluded from the page.
SELECT COUNT_BIG(*)
FROM dbo.DoiSoatCongLichSu
WHERE MaKy = @DoiSoatCongId;

SELECT MaLichSu, MaKy, MaChiTiet, MaNgoaiLe, RTRIM(MaNhanVien) AS MaNhanVien,
       NgayCong, HanhDong, LyDo, GhiChu, NguoiThucHien, ThoiGian, NguonThaoTac, CorrelationId
FROM dbo.DoiSoatCongLichSu
WHERE MaKy = @DoiSoatCongId
ORDER BY ThoiGian DESC, MaLichSu DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
