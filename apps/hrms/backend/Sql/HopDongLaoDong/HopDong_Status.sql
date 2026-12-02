UPDATE dbo.HopDongLaoDong
SET TrangThaiHopDong = @Next, GhiChu = COALESCE(@GhiChu, GhiChu), UpdatedAt = SYSDATETIME(), UpdatedBy = @User,
 NgayDuyetHopDong = CASE WHEN @Next = 'SIGNED' THEN GETDATE() ELSE NgayDuyetHopDong END,
 NguoiKyDuyet = CASE WHEN @Next = 'SIGNED' THEN @Approver ELSE NguoiKyDuyet END
WHERE Id = @Id AND TrangThaiHopDong = @Current
 AND (@Next <> 'ACTIVE' OR (NgayBatDau <= CAST(GETDATE() AS date) AND (NgayKetThuc IS NULL OR NgayKetThuc >= CAST(GETDATE() AS date))))
 AND (@Next <> 'EXP' OR NgayKetThuc < CAST(GETDATE() AS date));
SELECT @@ROWCOUNT;
