DECLARE @Current char(1);
SELECT @Current = TrangThai FROM dbo.PhanCongCa WITH (UPDLOCK, HOLDLOCK)
WHERE Id = @Id AND NgayLamViec = @NgayLamViec;
IF @Current IS NULL BEGIN SELECT 'Lich lam viec khong ton tai'; RETURN; END;
IF @Current = '4' BEGIN SELECT 'Lich lam viec da khoa'; RETURN; END;
IF @Current NOT IN ('1','2') BEGIN SELECT 'Trang thai lich khong cho phep thao tac'; RETURN; END;
-- Draft deletion and assigned cancellation retain audit history.
UPDATE dbo.PhanCongCa SET TrangThai = @Next, UpdatedAt = SYSDATETIME(), UpdatedBy = @User
WHERE Id = @Id AND NgayLamViec = @NgayLamViec AND TrangThai = @Current;
SELECT CAST(NULL AS nvarchar(200));
