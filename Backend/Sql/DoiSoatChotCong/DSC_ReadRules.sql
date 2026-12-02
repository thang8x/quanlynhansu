SELECT Id, MaQuyTac, TenQuyTac, NhomQuyTac, MoTa, MucDo, ChanChotCong,
       TuDongXuLy, ThuTuKiemTra, KichHoat
FROM dbo.QuyTacDoiSoatCong
WHERE @KichHoat IS NULL OR KichHoat = @KichHoat
ORDER BY ThuTuKiemTra, Id;
