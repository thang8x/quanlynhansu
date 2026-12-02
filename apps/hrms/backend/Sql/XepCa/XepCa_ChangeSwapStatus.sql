DECLARE @Status char(1), @Requester char(6), @Other char(6);
SELECT @Status = TrangThai, @Requester = MaNhanVienYeuCau, @Other = MaNhanVienDoi
FROM dbo.YeuCauDoiCa WITH (UPDLOCK, HOLDLOCK) WHERE Id = @Id AND NgayLamViec = @NgayLamViec;
IF @Status IS NULL BEGIN SELECT 'Yeu cau doi ca khong ton tai'; RETURN; END;
IF @Status <> '1' BEGIN SELECT 'Yeu cau doi ca da duoc xu ly'; RETURN; END;
IF @Next = '4' AND @Requester <> @Employee BEGIN SELECT 'Khong co quyen thuc hien thao tac'; RETURN; END;
UPDATE dbo.YeuCauDoiCa SET TrangThai = @Next, UpdatedAt = SYSDATETIME(), UpdatedBy = @User,
    NguoiDuyet = CASE WHEN @Next = '3' THEN @Employee ELSE NguoiDuyet END,
    NgayDuyet = CASE WHEN @Next = '3' THEN SYSDATETIME() ELSE NgayDuyet END
WHERE Id = @Id AND NgayLamViec = @NgayLamViec AND TrangThai = '1';
SELECT CAST(NULL AS nvarchar(200));
