DELETE FROM TiepNhanNhanSu
WHERE Id = @Id
  AND TrangThai = '1';

SELECT @@ROWCOUNT;
