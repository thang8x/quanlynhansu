SELECT * FROM dbo.DotDongBoChamCong WHERE (@Status IS NULL OR TrangThai=@Status)
ORDER BY Id DESC OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
