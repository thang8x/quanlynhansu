SELECT COUNT_BIG(*)
FROM dbo.DoiSoatCong
WHERE (@KyChamCongId IS NULL OR KyChamCongId = @KyChamCongId)
  AND (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan)
  AND (@PhamVi IS NULL OR PhamVi = @PhamVi)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai)
  AND (@DaChot IS NULL OR DaChot = @DaChot)
OPTION (RECOMPILE);

SELECT Id, KyChamCongId, RTRIM(MaBoPhan) AS MaBoPhan, PhamVi, LanChay, TrangThai,
       DataVersion, TongNhanVien, TongBatThuong, BatDauLuc, KetThucLuc, NguoiChay,
       DaChot, ChotLuc, NguoiChot, GhiChuChot
FROM dbo.DoiSoatCong
WHERE (@KyChamCongId IS NULL OR KyChamCongId = @KyChamCongId)
  AND (@MaBoPhan IS NULL OR MaBoPhan = @MaBoPhan)
  AND (@PhamVi IS NULL OR PhamVi = @PhamVi)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai)
  AND (@DaChot IS NULL OR DaChot = @DaChot)
ORDER BY BatDauLuc DESC, Id DESC
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY
OPTION (RECOMPILE);
