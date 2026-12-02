INSERT dbo.ServiceChargeMaster
    (KyLuong,Thang,Nam,QuyScThangTruoc,QuyScThang,TrangThai,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt)
OUTPUT INSERTED.*
VALUES
    (@KyLuong,@Thang,@Nam,@QuyScThangTruoc,@QuyScThang,@TrangThai,@CreatedBy,@CreatedAt,@UpdatedBy,@UpdatedAt);
