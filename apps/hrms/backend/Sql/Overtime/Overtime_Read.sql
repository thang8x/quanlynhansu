-- Version 0 contains the exact assignment date for drafts created by this module.
SELECT t.Id, COALESCE(a.KyChamCongId, b.KyChamCongId) AS KyChamCongId,
       t.NgayDangKyTangCa, RTRIM(t.MaNhanVien) AS MaNhanVien, t.LoaiTangCa, RTRIM(t.CaLamViecChinh) AS CaLamViecChinh,
       t.PhanCongCaId, t.ChamCongNgayId, t.LyDoTangCa, t.TuNgay, t.DenNgay, t.QuaDem, t.NgayLe,
       t.TyLeLuong, t.SoPhutThucTe, t.SoPhutDuyet, t.DaDuyet AS TrangThai, t.NgayDuyet,
       RTRIM(t.TruongBoPhan) AS TruongBoPhan, RTRIM(t.RequestedByHod) AS RequestedByHod, t.Version
FROM dbo.NhanVienTangCa AS t
LEFT JOIN dbo.NhanVienTangCaAudit AS a ON a.NhanVienTangCaId = t.Id AND a.Version = 0
LEFT JOIN dbo.BangChamCongNgay AS b ON b.Id = t.ChamCongNgayId AND b.MaNhanVien = t.MaNhanVien
LEFT JOIN dbo.PhanCongCa AS pc ON pc.Id = t.PhanCongCaId AND pc.NgayLamViec = COALESCE(a.NgayLamViec, b.NgayChamCong)
    AND pc.MaNhanVien = t.MaNhanVien AND pc.MaCa = t.CaLamViecChinh
LEFT JOIN dbo.BoPhan AS bp ON bp.MaBoPhan = pc.MaBoPhan AND (a.Id IS NULL OR a.MaBoPhan = pc.MaBoPhan)
    AND (b.Id IS NULL OR b.MaBoPhan = pc.MaBoPhan)
WHERE (@Global = 1 OR t.MaNhanVien = @ActorEmployee
    OR (@Hod = 1 AND bp.TruongBoPhan = @ActorEmployee))
  AND (@Id IS NULL OR t.Id = @Id)
  AND (@Employee IS NULL OR t.MaNhanVien = @Employee)
  AND (@Department IS NULL OR pc.MaBoPhan = @Department)
  AND (@Type IS NULL OR t.LoaiTangCa = @Type)
  AND (@Status IS NULL OR t.DaDuyet = @Status)
  AND (@From IS NULL OR t.NgayDangKyTangCa >= @From)
  AND (@To IS NULL OR t.NgayDangKyTangCa <= @To)
ORDER BY t.NgayDangKyTangCa DESC, t.Id DESC
OFFSET @Offset ROWS FETCH NEXT @Take ROWS ONLY;
