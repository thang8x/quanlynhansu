SET NOCOUNT ON;

DECLARE @KyChamCongId bigint;
SELECT @KyChamCongId = KyChamCongId
FROM dbo.BangTongHopCongNgay
WHERE Id = @Id;

IF @KyChamCongId IS NULL
    THROW 52361, N'Không tìm thấy bản ghi chấm công ngày.', 1;

-- Hold the period lock through commit so the period cannot close during the edit.
IF NOT EXISTS (
    SELECT 1
    FROM dbo.KyChamCong WITH (UPDLOCK, HOLDLOCK)
    WHERE Id = @KyChamCongId AND TrangThai IN ('O', 'R')
)
    THROW 52362, N'Kỳ chấm công không cho phép cập nhật.', 1;

-- Check the final timestamp pair under the row lock, including one-sided edits.
DECLARE @GioVao datetime, @GioRa datetime;
SELECT @GioVao = CASE WHEN @SetGioVao = 1 THEN @NgayGioVaoThucTe ELSE NgayGioVaoThucTe END,
       @GioRa = CASE WHEN @SetGioRa = 1 THEN @NgayGioRaThucTe ELSE NgayGioRaThucTe END
FROM dbo.BangTongHopCongNgay WITH (UPDLOCK, HOLDLOCK)
WHERE Id = @Id AND KyChamCongId = @KyChamCongId AND Locked = 0;

IF @GioVao > @GioRa
    THROW 52363, N'Giờ vào thực tế không được sau giờ ra thực tế.', 1;

DECLARE @Now datetime = GETDATE();

UPDATE dbo.BangTongHopCongNgay
SET NgayGioVaoThucTe = @GioVao,
    NgayGioRaThucTe = @GioRa,
    SoPhutVaoTre = COALESCE(@SoPhutVaoTre, SoPhutVaoTre),
    SoPhutVeSom = COALESCE(@SoPhutVeSom, SoPhutVeSom),
    SoPhutLamViec = COALESCE(@SoPhutLamViec, SoPhutLamViec),
    SoPhutTangCa = COALESCE(@SoPhutTangCa, SoPhutTangCa),
    SoPhutQuaDem = COALESCE(@SoPhutQuaDem, SoPhutQuaDem),
    ChinhSuaCongLan = COALESCE(ChinhSuaCongLan, 0) + 1,
    NgayCapNhatLaiCong = @Now,
    UpdatedBy = @UpdatedBy,
    UpdatedAt = @Now
OUTPUT INSERTED.*
WHERE Id = @Id AND KyChamCongId = @KyChamCongId AND Locked = 0;
