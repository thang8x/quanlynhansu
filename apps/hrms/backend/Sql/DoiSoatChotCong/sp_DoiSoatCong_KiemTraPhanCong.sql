/* Manual-review deployment artifact only. Do not execute automatically.
   Read-only C03/C05 preview; it does not create reconciliation run/issues. */
CREATE OR ALTER PROCEDURE dbo.sp_DoiSoatCong_KiemTraPhanCong
    @KyChamCongId bigint
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @TuNgay date;
    DECLARE @DenNgayExclusive datetime2(3);

    SELECT
        @TuNgay = ky.TuNgay,
        @DenNgayExclusive = DATEADD(day, 1, CONVERT(datetime2(3), ky.DenNgay))
    FROM dbo.KyChamCong AS ky
    WHERE ky.Id = @KyChamCongId;

    IF @TuNgay IS NULL OR @DenNgayExclusive IS NULL
        THROW 51000, 'DOISOAT_KY_NOT_FOUND', 1;

    ;WITH PhanCongHopLe AS
    (
        SELECT
            pc.Id,
            pc.NgayLamViec,
            pc.MaNhanVien,
            pc.MaBoPhan,
            pc.ThoiGianBatDau,
            pc.ThoiGianKetThuc
        FROM dbo.PhanCongCa AS pc
        WHERE pc.ThoiGianBatDau IS NOT NULL
          AND pc.ThoiGianKetThuc IS NOT NULL
          AND pc.ThoiGianKetThuc > pc.ThoiGianBatDau
          AND pc.TrangThai <> '5'
          AND pc.MaCa IS NOT NULL
          AND pc.MaCa <> 'DO000'
          AND pc.MaLoaiNghiPhep IS NULL
          AND pc.ThoiGianBatDau < @DenNgayExclusive
          AND pc.ThoiGianKetThuc > CONVERT(datetime2(3), @TuNgay)
    ),
    CapChongCheo AS
    (
        SELECT
            a.MaNhanVien,
            COALESCE(a.MaBoPhan, b.MaBoPhan) AS MaBoPhan,
            a.NgayLamViec AS NgayLamViecA,
            b.NgayLamViec AS NgayLamViecB,
            CASE WHEN a.ThoiGianBatDau <= b.ThoiGianBatDau THEN a.NgayLamViec ELSE b.NgayLamViec END AS NgayCong,
            a.Id AS PhanCongCaId,
            b.Id AS PhanCongCaLienQuanId,
            a.ThoiGianBatDau,
            a.ThoiGianKetThuc,
            b.ThoiGianBatDau AS ThoiGianBatDauLienQuan,
            b.ThoiGianKetThuc AS ThoiGianKetThucLienQuan,
            CASE WHEN a.ThoiGianBatDau > b.ThoiGianBatDau THEN a.ThoiGianBatDau ELSE b.ThoiGianBatDau END AS ThoiGianChongCheoTu,
            CASE WHEN a.ThoiGianKetThuc < b.ThoiGianKetThuc THEN a.ThoiGianKetThuc ELSE b.ThoiGianKetThuc END AS ThoiGianChongCheoDen
        FROM PhanCongHopLe AS a
        INNER JOIN PhanCongHopLe AS b
            ON b.MaNhanVien = a.MaNhanVien
           AND
           (
                a.NgayLamViec < b.NgayLamViec
                OR (a.NgayLamViec = b.NgayLamViec AND a.Id < b.Id)
           )
           AND a.ThoiGianBatDau < b.ThoiGianKetThuc
           AND b.ThoiGianBatDau < a.ThoiGianKetThuc
    )
    SELECT
        r.MaQuyTac,
        RTRIM(overlap.MaNhanVien) AS MaNhanVien,
        RTRIM(overlap.MaBoPhan) AS MaBoPhan,
        overlap.NgayCong,
        overlap.PhanCongCaId,
        overlap.PhanCongCaLienQuanId,
        overlap.ThoiGianBatDau,
        overlap.ThoiGianKetThuc,
        overlap.ThoiGianBatDauLienQuan,
        overlap.ThoiGianKetThucLienQuan,
        overlap.ThoiGianChongCheoTu,
        overlap.ThoiGianChongCheoDen,
        CAST(DATEDIFF_BIG(millisecond, overlap.ThoiGianChongCheoTu, overlap.ThoiGianChongCheoDen) / 1000.0 AS decimal(19, 3)) AS SoGiayChongCheo,
        CAST('ISSUE' AS varchar(20)) AS TrangThaiDanhGia
    FROM CapChongCheo AS overlap
    CROSS APPLY
    (
        VALUES ('C03'), ('C05')
    ) AS r(MaQuyTac)
    WHERE overlap.ThoiGianChongCheoTu < overlap.ThoiGianChongCheoDen
      AND (r.MaQuyTac = 'C03' OR overlap.NgayLamViecA = overlap.NgayLamViecB)
    ORDER BY overlap.NgayCong, overlap.MaNhanVien, overlap.ThoiGianChongCheoTu,
             r.MaQuyTac, overlap.PhanCongCaId, overlap.PhanCongCaLienQuanId;
END;
