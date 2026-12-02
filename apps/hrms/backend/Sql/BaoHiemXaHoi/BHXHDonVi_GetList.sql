SET NOCOUNT ON;

SELECT COUNT_BIG(*)
FROM dbo.BHXHDonVi
WHERE (@CapDonVi IS NULL OR CapDonVi = @CapDonVi)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai)
  AND (@IdDonViCha IS NULL OR IdDonViCha = @IdDonViCha);

SELECT Id, MaDonVi, MaCoQuanBHXH, MaDinhDanhLienThong,
    TenDonVi, CapDonVi, IdDonViCha, TenTinhThanh,
    DiaChi, DienThoai, Email, NgayHieuLuc,
    NgayHetHieuLuc, TrangThai, NguonDuLieu, NgayDongBo,
    NgayTao, NgayCapNhat
FROM dbo.BHXHDonVi
WHERE (@CapDonVi IS NULL OR CapDonVi = @CapDonVi)
  AND (@TrangThai IS NULL OR TrangThai = @TrangThai)
  AND (@IdDonViCha IS NULL OR IdDonViCha = @IdDonViCha)
ORDER BY MaDonVi, Id
OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
