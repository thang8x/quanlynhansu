INSERT dbo.KyLuong (Nam,Thang,KyChamCongId,TienTe,TinhTrang,LanTinhLuongThu,NgayTinhLuongGanNhat,
    NgayChotLuong,NguoiChotLuong,NgayDuyetLuong,NgayChuyenLuong,CreatedAt,CreatedBy)
OUTPUT INSERTED.*
VALUES (@Nam,@Thang,@KyChamCongId,@TienTe,@TinhTrang,@LanTinhLuongThu,@NgayTinhLuongGanNhat,
    @NgayChotLuong,@NguoiChotLuong,@NgayDuyetLuong,@NgayChuyenLuong,@CreatedAt,@CreatedBy);
