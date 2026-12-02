-- Read-only diagnostics for the reported administrative schedules.
SELECT TOP (20)
    p.Id,p.MaCa,p.NgayLamViec,p.CreatedAt,p.NguonPhanCong,
    p.ThoiGianBatDau,p.ThoiGianKetThuc,
    c.KyHieuCa,c.GioBatDau,c.GioKetThuc,c.QuaNgay,
    DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),c.GioBatDau),
        CONVERT(datetime2(0),p.NgayLamViec)) AS BatDauTheoDanhMuc,
    DATEADD(second,DATEDIFF(second,CONVERT(time,'00:00'),c.GioKetThuc),
        DATEADD(day,CONVERT(int,c.QuaNgay),CONVERT(datetime2(0),p.NgayLamViec))) AS KetThucTheoDanhMuc
FROM dbo.PhanCongCa p
LEFT JOIN dbo.CaLamViec c ON c.MaCa=p.MaCa
WHERE p.NgayLamViec='20261102'
ORDER BY p.CreatedAt DESC,p.Id DESC;

SELECT name,is_disabled,OBJECT_DEFINITION(object_id) AS TriggerDefinition
FROM sys.triggers
WHERE parent_id=OBJECT_ID('dbo.PhanCongCa');
