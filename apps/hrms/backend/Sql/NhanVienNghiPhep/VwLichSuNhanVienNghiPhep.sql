-- Run in the HRMS database before using the new history queries.
-- Preserve applications without an approver and historical lookup records.
CREATE OR ALTER VIEW dbo.VwLichSuNhanVienNghiPhep
AS
SELECT p.Id, p.MaNhanVien, nv.Ho, nv.TenDem, nv.Ten, nv.NgaySinh,
       p.MaBoPhan, bp.TenBoPhan, p.MaChucVu, cv.TenChucVu,
       p.NgayDangKyLichNghi, p.TuNgay, p.DenNgay, p.SoNgayNghi,
       p.LyDoNghi, p.NgayDuyet, p.NguoiDuyetDon, p.TinhTrang
FROM dbo.NhanVienNghiPhep p
LEFT JOIN dbo.NhanVien nv ON nv.MaNhanVien = p.MaNhanVien
LEFT JOIN dbo.BoPhan bp ON bp.MaBoPhan = p.MaBoPhan
LEFT JOIN dbo.ChucVu cv ON cv.MaChucVu = p.MaChucVu;
-- No join to the approver is needed: this view returns the saved approver code.
