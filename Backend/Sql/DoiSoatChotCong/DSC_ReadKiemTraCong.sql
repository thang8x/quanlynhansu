SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
BEGIN TRANSACTION;

-- Đọc kỳ trước rồi giữ khóa đến hết truy vấn để tổng hợp, số dòng và trang chi tiết cùng một lần kiểm tra.
DECLARE @KyId bigint, @Id bigint, @IsNew bit = 1;
SELECT @KyId = Id FROM dbo.KyChamCong WITH (HOLDLOCK) WHERE Id = @KyChamCongId;
SELECT @Id = Id FROM dbo.KiemTraCongSummary WITH (HOLDLOCK) WHERE KyChamCongId = @KyId;

-- Nếu kỳ chưa được chạy theo schema mới, đọc kết quả được lưu trữ từ hệ thống cũ.
IF @Id IS NULL
BEGIN
    SET @IsNew = 0;
    SELECT TOP (1) @Id = KiemTraKyCongId FROM dbo.KiemTraCong
    WHERE KyChamCongId = @KyChamCongId
    ORDER BY NgayKiemTraGanNhat DESC, KiemTraKyCongId DESC;
END;

IF @IsNew = 1
BEGIN
    SELECT s.Id AS KiemTraKyCongId, s.KyChamCongId, CONVERT(date, s.NgayKiemTraMotNhat) AS NgayKiemTra,
           s.TongSoNhanVien, totals.TongSoCongHanhChinh, totals.TongSoCongXoayCa,
           s.SoCongDat AS TongCongDat, s.SoCongKhongDat AS TongCongKhongDat,
           s.SoCongCanBoSung, s.SoCongCanBoSungTangCa, s.SoCongCanLogPhep,
           s.NgayKiemTraMotNhat AS NgayKiemTraGanNhat, s.KiemTraLanThu AS ChayKiemTraLanThu,
           s.SanSangChotCong, k.NgayChot AS NgayChotKyChamCong, s.CreatedAt, s.CreatedBy, s.UpdatedAt, s.UpdatedBy,
           'MOI' AS NguonKetQua
    FROM dbo.KiemTraCongSummary s
    JOIN dbo.KyChamCong k ON k.Id = s.KyChamCongId
    CROSS APPLY (
        SELECT COUNT(CASE WHEN LoaiHinhLamViec = '1' THEN 1 END) AS TongSoCongHanhChinh,
               COUNT(CASE WHEN LoaiHinhLamViec = 'C' THEN 1 END) AS TongSoCongXoayCa
        FROM dbo.KiemTraCongChiTiet WHERE KiemTraKyCongId = s.Id
    ) totals
    WHERE s.Id = @Id;
END
ELSE
BEGIN
    SELECT s.KiemTraKyCongId, s.KyChamCongId, s.NgayKiemTra, s.TongSoNhanVien, s.TongSoCongHanhChinh,
           s.TongSoCongXoayCa, s.TongCongDat, s.TongCongKhongDat, s.NgayKiemTraGanNhat, s.ChayKiemTraLanThu,
           CONVERT(bit, 0) AS SanSangChotCong, COALESCE(k.NgayChot, s.NgayChotKyChamCong) AS NgayChotKyChamCong,
           s.CreatedAt, s.CreatedBy, s.UpdatedAt, s.UpdatedBy, 'CU' AS NguonKetQua
    FROM dbo.KiemTraCong s LEFT JOIN dbo.KyChamCong k ON k.Id = s.KyChamCongId
    WHERE s.KiemTraKyCongId = @Id;
END;

IF @IsNew = 1
    SELECT COUNT_BIG(*) FROM dbo.KiemTraCongChiTiet WHERE KiemTraKyCongId = @Id;
ELSE
    SELECT COUNT_BIG(*) FROM dbo.KiemTraCongChiTietCu WHERE KiemTraKyCongId = @Id;

WITH ChiTietTrang AS (
    SELECT KiemTraKyCongDetailId, KiemTraKyCongId, MaNhanVien, MaBoPhan, MaCa, CongDat, MaLoi,
           BoSungCong, BoSungNghiPhepRefId, BoSungTangCa, TangCaRefId, SoPhutTre, SoPhutVeSom,
           CoBiTruLuong, BangChamCongNgayId, NgayChamCong, BoSungCa, MaCanhBao, NgayKiemTra,
           LoaiHinhLamViec, ChanChotCong, NoiDungQuyTac
    FROM dbo.KiemTraCongChiTiet WHERE @IsNew = 1 AND KiemTraKyCongId = @Id
    UNION ALL
    SELECT KiemTraKyCongDetailId, KiemTraKyCongId, MaNhanVien, MaBoPhan, MaCa, CongDat, MaLoi,
           BoSungCong, BoSungNghiPhepRefId, BoSungTangCa, TangCaRefId, SoPhutTre, SoPhutVeSom,
           CoBiTruLuong, BangChamCongNgayId, NgayChamCong, BoSungCa, MaCanhBao, NgayKiemTra,
           NULL, NULL,
           CASE COALESCE(NULLIF(RTRIM(MaLoi), ''), RTRIM(MaCanhBao))
               WHEN 'E1' THEN N'Đi trễ' WHEN 'E2' THEN N'Về sớm'
               WHEN 'E3' THEN N'Thiếu IN' WHEN 'E4' THEN N'Thiếu OUT'
               WHEN 'E5' THEN N'Thiếu phút công hợp lệ'
               WHEN 'W1' THEN N'Có log khi không phân ca, vào ngày nghỉ hoặc lễ'
               WHEN 'W2' THEN N'Có log trong ngày nghỉ đã duyệt'
               WHEN 'W3' THEN N'Giờ OUT vượt giờ kết thúc ca trên 60 phút'
               WHEN 'W4' THEN N'Ngày OUT sau ngày IN'
           END
    FROM dbo.KiemTraCongChiTietCu WHERE @IsNew = 0 AND KiemTraKyCongId = @Id
    ORDER BY NgayChamCong DESC, KiemTraKyCongDetailId DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
)
SELECT d.KiemTraKyCongDetailId, d.KiemTraKyCongId, RTRIM(d.MaNhanVien) AS MaNhanVien,
       NULLIF(CONCAT_WS(N' ', NULLIF(TRIM(n.Ho), N''), NULLIF(TRIM(n.TenDem), N''), NULLIF(TRIM(n.Ten), N'')), N'') AS HoTen,
       n.NgaySinh, RTRIM(n.GioiTinh) AS GioiTinh, RTRIM(d.MaBoPhan) AS MaBoPhan, b.TenBoPhan,
       RTRIM(d.MaCa) AS MaCa, d.CongDat, RTRIM(d.MaLoi) AS MaLoi, d.BoSungCong, d.BoSungNghiPhepRefId,
       d.BoSungTangCa, d.TangCaRefId, d.SoPhutTre, d.SoPhutVeSom, d.CoBiTruLuong, d.BangChamCongNgayId,
       d.NgayChamCong, d.BoSungCa, RTRIM(d.MaCanhBao) AS MaCanhBao, d.NgayKiemTra,
       d.LoaiHinhLamViec, d.ChanChotCong, d.NoiDungQuyTac
FROM ChiTietTrang d
LEFT JOIN dbo.NhanVien n ON n.MaNhanVien = d.MaNhanVien
LEFT JOIN dbo.BoPhan b ON b.MaBoPhan = d.MaBoPhan
ORDER BY d.NgayChamCong DESC, d.KiemTraKyCongDetailId DESC;

COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
