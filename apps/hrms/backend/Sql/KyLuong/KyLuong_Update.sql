-- Điều kiện trạng thái bảo vệ yêu cầu cũ khi có nhiều người cùng cập nhật kỳ lương.
UPDATE dbo.KyLuong
SET Nam=@Nam, Thang=@Thang, KyChamCongId=@KyChamCongId, TienTe=@TienTe, TinhTrang=@TinhTrang,
    LanTinhLuongThu=@LanTinhLuongThu, NgayTinhLuongGanNhat=@NgayTinhLuongGanNhat,
    NgayChotLuong=@NgayChotLuong, NguoiChotLuong=@NguoiChotLuong,
    NgayDuyetLuong=@NgayDuyetLuong, NgayChuyenLuong=@NgayChuyenLuong
OUTPUT INSERTED.*
WHERE Id=@Id AND TinhTrang=@ExpectedStatus;
