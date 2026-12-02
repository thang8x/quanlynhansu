SET NOCOUNT ON;
IF @@TRANCOUNT = 0 THROW 51000, 'PHAN_CONG_CA_UPDATE_CONFLICT', 1;

DECLARE @Changes TABLE
(
    Id bigint NULL,
    NgayLamViec date NOT NULL PRIMARY KEY,
    ThoiGianBatDau datetime NOT NULL,
    ThoiGianKetThuc datetime NOT NULL,
    ToanCa bit NOT NULL,
    OriginalStart datetime NULL,
    OriginalEnd datetime NULL
);
INSERT @Changes (Id, NgayLamViec, ThoiGianBatDau, ThoiGianKetThuc, ToanCa, OriginalStart, OriginalEnd)
SELECT Id, NgayLamViec, ThoiGianBatDau, ThoiGianKetThuc, ToanCa, OriginalStart, OriginalEnd
FROM OPENJSON(@Rows) WITH
(
    Id bigint '$.Id', NgayLamViec date '$.NgayLamViec',
    ThoiGianBatDau datetime '$.ThoiGianBatDau', ThoiGianKetThuc datetime '$.ThoiGianKetThuc',
    ToanCa bit '$.ToanCa', OriginalStart datetime '$.OriginalStart', OriginalEnd datetime '$.OriginalEnd'
);
DECLARE @ExpectedUpdates int = (SELECT COUNT(*) FROM @Changes WHERE Id IS NOT NULL),
        @ExpectedInserts int = (SELECT COUNT(*) FROM @Changes WHERE Id IS NULL),
        @Updated int, @Inserted int;

-- The approval and every schedule change belong to the caller's single transaction.
UPDATE dbo.NhanVienNghiPhep
SET TinhTrang = 'A', NgayDuyet = @Now, NguoiDuyetDon = @Approver,
    UpdatedAt = @User, UpdatedBy = @Now -- These two audit columns have inverted SQL types in the supplied schema.
WHERE Id = @Id AND MaNhanVien = @Employee AND TinhTrang = 'N';
IF @@ROWCOUNT <> 1 THROW 51000, 'PHAN_CONG_CA_UPDATE_CONFLICT', 1;

UPDATE p
SET MaLoaiNghiPhep = @Code, ToanCa = c.ToanCa,
    ThoiGianBatDau = c.ThoiGianBatDau, ThoiGianKetThuc = c.ThoiGianKetThuc,
    UpdatedAt = @Now, UpdatedBy = @User
FROM dbo.PhanCongCa p
JOIN @Changes c ON c.Id = p.Id AND c.NgayLamViec = p.NgayLamViec
WHERE p.MaNhanVien = @Employee AND p.TrangThai <> '5'
  AND NULLIF(RTRIM(p.MaLoaiNghiPhep), '') IS NULL
  AND p.ThoiGianBatDau = c.OriginalStart AND p.ThoiGianKetThuc = c.OriginalEnd;
SET @Updated = @@ROWCOUNT;
IF @Updated <> @ExpectedUpdates THROW 51000, 'PHAN_CONG_CA_UPDATE_CONFLICT', 1;

INSERT dbo.PhanCongCa
    (Id, NgayLamViec, MaNhanVien, MaCa, MaLoaiNghiPhep, ToanCa, MaBoPhan, MaChucVu,
     ThoiGianBatDau, ThoiGianKetThuc, GioCongChuan, HeSoCa, TrangThai, NguonPhanCong,
     CreatedAt, CreatedBy, IsLocked)
SELECT NEXT VALUE FOR dbo.XepCa_PhanCongCaSequence, c.NgayLamViec, @Employee, '00000', @Code, c.ToanCa,
       @Department, @Position, c.ThoiGianBatDau, c.ThoiGianKetThuc, 0, 1, '2', '1', @Now, @User, 1
FROM @Changes c
WHERE c.Id IS NULL
  AND NOT EXISTS
  (
      SELECT 1 FROM dbo.PhanCongCa p WITH (UPDLOCK, HOLDLOCK)
      WHERE p.MaNhanVien = @Employee AND p.NgayLamViec = c.NgayLamViec AND p.TrangThai <> '5'
  );
SET @Inserted = @@ROWCOUNT;
IF @Inserted <> @ExpectedInserts THROW 51000, 'PHAN_CONG_CA_UPDATE_CONFLICT', 1;

SELECT @Id AS Id, RTRIM(@Employee) AS MaNhanVien, 'A' AS TinhTrang,
       RTRIM(@Approver) AS NguoiDuyetDon, @Now AS NgayDuyet,
       @Updated AS SoPhanCongCapNhat, @Inserted AS SoPhanCongTaoMoi;
