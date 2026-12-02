SELECT b.Id AS ChamCongNgayId, b.KyChamCongId, RTRIM(b.MaNhanVien) AS MaNhanVien,
       b.NgayChamCong, pc.Id AS PhanCongCaId, RTRIM(b.MaCa) AS MaCa, b.ThoiGianBatDauCa, b.ThoiGianKetThucCa,
       b.GioVaoThucTe, b.GioRaThucTe, b.SoLuotQuet, b.TrangThaiChamCong, b.SoPhutTangCa, b.SoPhutTangCaDuyet,
       CASE
           WHEN b.IsLocked = 1 OR k.TrangThai <> 'O' OR b.NgayChamCong NOT BETWEEN k.TuNgay AND k.DenNgay
                THEN 'PERIOD_LOCKED'
           WHEN pc.Id IS NULL THEN 'SHIFT_MISMATCH'
           WHEN NOT EXISTS (
               SELECT 1 FROM dbo.DoiSoatCong AS r
               WHERE r.KyChamCongId = b.KyChamCongId
                   AND (r.PhamVi = 'PERIOD' OR (r.PhamVi = 'DEPARTMENT' AND r.MaBoPhan = b.MaBoPhan))
                   AND r.TrangThai = 'COMPLETED' AND r.KetThucLuc IS NOT NULL AND r.DaChot = 0
           ) THEN 'RECONCILIATION_NOT_COMPLETED'
           WHEN b.SoLuotQuet < 2 OR b.GioVaoThucTe IS NULL OR b.GioRaThucTe IS NULL
               OR b.GioRaThucTe <= b.GioVaoThucTe THEN 'ATTENDANCE_INCOMPLETE'
           ELSE 'OVERTIME_ELIGIBILITY_UNAVAILABLE'
       END AS MaKetQua
FROM dbo.BangChamCongNgay AS b
JOIN dbo.KyChamCong AS k ON k.Id = b.KyChamCongId
LEFT JOIN dbo.PhanCongCa AS pc ON pc.Id = b.BangCaId AND pc.NgayLamViec = b.NgayChamCong
    AND pc.MaNhanVien = b.MaNhanVien AND pc.MaCa = b.MaCa AND pc.TrangThai NOT IN ('5', 'D')
    AND pc.MaCa <> 'DO000' AND NULLIF(RTRIM(pc.MaLoaiNghiPhep), '') IS NULL
LEFT JOIN dbo.BoPhan AS bp ON bp.MaBoPhan = b.MaBoPhan AND bp.MaBoPhan = pc.MaBoPhan
WHERE (@Global = 1 OR b.MaNhanVien = @ActorEmployee
    OR (@Hod = 1 AND bp.TruongBoPhan = @ActorEmployee))
  AND (@Id IS NULL OR b.Id = @Id)
  AND (@KyChamCongId IS NULL OR b.KyChamCongId = @KyChamCongId)
  AND (@Employee IS NULL OR b.MaNhanVien = @Employee)
  AND (@WorkDate IS NULL OR b.NgayChamCong = @WorkDate);
