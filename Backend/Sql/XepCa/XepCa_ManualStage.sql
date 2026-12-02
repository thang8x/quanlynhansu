CREATE TABLE #ManualAssignmentRows
(
    RowNo int NOT NULL PRIMARY KEY,
    Id bigint NULL,
    NgayLamViec date NOT NULL,
    MaNhanVien char(6) NOT NULL,
    MaCa char(5) NOT NULL,
    MaBoPhan char(2) NULL,
    MaChucVu char(4) NULL,
    ThoiGianBatDau datetime NOT NULL,
    ThoiGianKetThuc datetime NOT NULL
);

CREATE TABLE #ManualEmployees (MaNhanVien char(6) NOT NULL PRIMARY KEY);
CREATE TABLE #ManualExisting
(
    RowNo int NOT NULL, Id bigint NOT NULL, NgayLamViec date NOT NULL,
    MaNhanVien char(6) NOT NULL, TrangThai char(1) NOT NULL
);
CREATE INDEX IX_ManualExisting_RowNo ON #ManualExisting(RowNo);
CREATE TABLE #ManualNewIds (RowNo int NOT NULL PRIMARY KEY, Id bigint NOT NULL);
CREATE TABLE #ManualResult
(
    ViTri int NOT NULL PRIMARY KEY, Id bigint NOT NULL, NgayLamViec date NOT NULL,
    MaNhanVien char(6) NOT NULL, MaCa char(5) NOT NULL, ThaoTac varchar(6) NOT NULL
);
