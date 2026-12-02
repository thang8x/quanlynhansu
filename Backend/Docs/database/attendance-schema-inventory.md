# Attendance schema inventory

Read-only inventory of local DEV database `HRMS` on SQL Server Express. Connection used Windows integrated authentication. No Azure connection, row data, or secrets were read.

The initial catalog query from the implementation contract returned 209 column rows across all 13 requested tables. Four audit columns on `BangChamCongNgay` were confirmed afterward, bringing the current inventory to 213 columns. The supplementary read-only catalog query measured about 4.5 seconds; an additional computed-column query found none. Catalog data includes byte length, precision, scale, nullability, identity, default, PK/UQ, FK, index/filter, CHECK, trigger and procedure dependency metadata.

## Table presence

| Table | Schema | Presence | Columns |
|---|---|---|---:|
| BangChamCongNgay | dbo | PRESENT | 35 |
| CongThangSnapshot | dbo | PRESENT | 15 |
| DieuChinhChamCong | dbo | PRESENT | 19 |
| DoiSoatCong | dbo | PRESENT | 13 |
| DoiSoatCongChiTiet | dbo | PRESENT | 18 |
| DuLieuChamCongGoc | dbo | PRESENT | 13 |
| KyChamCong | dbo | PRESENT | 16 |
| LichSuChotCong | dbo | PRESENT | 10 |
| NgayLe | dbo | PRESENT | 12 |
| NhanVienNghiPhep | dbo | PRESENT | 17 |
| PhanCongCa | dbo | PRESENT | 21 |
| PheDuyetCongBoPhan | dbo | PRESENT | 12 |
| QuyTacDoiSoatCong | dbo | PRESENT | 12 |

## Column details

### dbo.BangChamCongNgay

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | KyChamCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | NgayChamCong | date | 3 | 10 | 0 | NO | NO |  |
| 4 | MaNhanVien | char | 6 | 0 | 0 | NO | NO |  |
| 5 | MaBoPhan | char | 2 | 0 | 0 | YES | NO |  |
| 6 | BangCaId | bigint | 8 | 19 | 0 | YES | NO |  |
| 7 | MaCa | char | 5 | 0 | 0 | YES | NO |  |
| 8 | SoPhutCongChuan | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 9 | SoPhutNghiGiuaCa | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 10 | GioBatDauCa | time | 3 | 8 | 0 | YES | NO |  |
| 11 | GioKetThucCa | time | 3 | 8 | 0 | YES | NO |  |
| 12 | ThoiGianBatDauCa | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 13 | ThoiGianKetThucCa | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 14 | GioVaoThucTe | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 15 | GioRaThucTe | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 16 | SoLuotQuet | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 17 | SoPhutDiTre | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 18 | SoPhutVeSom | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 19 | SoPhutLamViecThucTe | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 20 | SoPhutCongHopLe | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 21 | SoPhutTangCa | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 22 | SoPhutTangCaDuyet | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 23 | SoPhutQuaDem | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 24 | QuaDem | bit | 1 | 1 | 0 | NO | NO | ((0)) |
| 25 | MaLoaiNghiPhep | char | 5 | 0 | 0 | YES | NO |  |
| 26 | TrangThaiChamCong | varchar | 20 | 0 | 0 | NO | NO | ('CHUA_TINH') |
| 27 | IsLocked | bit | 1 | 1 | 0 | NO | NO | ((0)) |
| 28 | KiemTraLanThu | int | 4 | 10 | 0 | YES | NO |  |
| 29 | NgayKiemTraLanCuoi | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 30 | DieuChinhLogRefId | bigint | 8 | 19 | 0 | YES | NO |  |
| 31 | YeuCauDoiCaRefId | bigint | 8 | 19 | 0 | YES | NO |  |
| 32 | GhiChu | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 33 | CalculatedAt | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 34 | CreatedAt | datetime2 | 6 | 19 | 0 | NO | NO | (sysdatetime()) |
| 35 | UpdatedAt | datetime2 | 6 | 19 | 0 | YES | NO |  |

### dbo.CongThangSnapshot

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | KyChamCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | PhienBanChot | int | 4 | 10 | 0 | NO | NO |  |
| 4 | MaNhanVien | char | 6 | 0 | 0 | NO | NO |  |
| 5 | MaBoPhan | char | 2 | 0 | 0 | NO | NO |  |
| 6 | CongChuan | decimal | 9 | 12 | 4 | NO | NO | ((0)) |
| 7 | CongThucTe | decimal | 9 | 12 | 4 | NO | NO | ((0)) |
| 8 | CongPhep | decimal | 9 | 12 | 4 | NO | NO | ((0)) |
| 9 | CongLe | decimal | 9 | 12 | 4 | NO | NO | ((0)) |
| 10 | GioOT | decimal | 9 | 12 | 2 | NO | NO | ((0)) |
| 11 | PhutDiMuon | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 12 | PhutVeSom | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 13 | DataVersion | bigint | 8 | 19 | 0 | NO | NO |  |
| 14 | ChotLuc | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 15 | NguoiChot | nvarchar | 200 | 0 | 0 | NO | NO |  |

### dbo.DieuChinhChamCong

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | DoiSoatChiTietId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | MaNhanVien | nvarchar | 12 | 0 | 0 | NO | NO |  |
| 4 | NgayCong | date | 3 | 10 | 0 | NO | NO |  |
| 5 | LoaiDieuChinh | varchar | 30 | 0 | 0 | NO | NO |  |
| 6 | PhanCongCaId | bigint | 8 | 19 | 0 | YES | NO |  |
| 7 | GioInMoi | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 8 | GioOutMoi | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 9 | SoPhutDieuChinh | int | 4 | 10 | 0 | YES | NO |  |
| 10 | LyDo | nvarchar | 2000 | 0 | 0 | NO | NO |  |
| 11 | TrangThai | varchar | 20 | 0 | 0 | NO | NO | ('PENDING') |
| 12 | NguoiDeXuat | nvarchar | 200 | 0 | 0 | NO | NO |  |
| 13 | DeXuatLuc | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 14 | NguoiDuyet | nvarchar | 200 | 0 | 0 | YES | NO |  |
| 15 | DuyetLuc | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 16 | LyDoTuChoi | nvarchar | 2000 | 0 | 0 | YES | NO |  |
| 17 | AppliedAt | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 18 | AppliedBy | nvarchar | 200 | 0 | 0 | YES | NO |  |
| 19 | RowVer | timestamp | 8 | 0 | 0 | NO | NO |  |

### dbo.DoiSoatCong

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | KyChamCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | MaBoPhan | char | 2 | 0 | 0 | YES | NO |  |
| 4 | PhamVi | varchar | 15 | 0 | 0 | NO | NO | ('PERIOD') |
| 5 | LanChay | int | 4 | 10 | 0 | NO | NO |  |
| 6 | TrangThai | varchar | 20 | 0 | 0 | NO | NO | ('RUNNING') |
| 7 | DataVersion | bigint | 8 | 19 | 0 | NO | NO |  |
| 8 | TongNhanVien | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 9 | TongBatThuong | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 10 | BatDauLuc | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 11 | KetThucLuc | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 12 | NguoiChay | nvarchar | 200 | 0 | 0 | YES | NO |  |
| 13 | LoiXuLy | nvarchar | 4000 | 0 | 0 | YES | NO |  |

### dbo.DoiSoatCongChiTiet

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | DoiSoatCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | MaNhanVien | char | 6 | 0 | 0 | NO | NO |  |
| 4 | MaBoPhan | char | 2 | 0 | 0 | YES | NO |  |
| 5 | NgayCong | date | 3 | 10 | 0 | NO | NO |  |
| 6 | PhanCongCaId | bigint | 8 | 19 | 0 | YES | NO |  |
| 7 | MaQuyTacId | varchar | 20 | 0 | 0 | NO | NO |  |
| 8 | MucDo | varchar | 15 | 0 | 0 | NO | NO |  |
| 9 | TrangThai | varchar | 20 | 0 | 0 | NO | NO | ('OPEN') |
| 10 | MoTa | nvarchar | 2000 | 0 | 0 | YES | NO |  |
| 11 | GiaTriDuKien | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 12 | GiaTriThucTe | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 13 | IssueKey | varbinary | 32 | 0 | 0 | NO | NO |  |
| 14 | ResolvedAt | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 15 | ResolvedBy | nvarchar | 200 | 0 | 0 | YES | NO |  |
| 16 | GhiChuXuLy | nvarchar | 2000 | 0 | 0 | YES | NO |  |
| 17 | CreatedAt | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 18 | RowVer | timestamp | 8 | 0 | 0 | NO | NO |  |

### dbo.DuLieuChamCongGoc

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | ThoiGianQuet | datetime2 | 6 | 19 | 0 | NO | NO |  |
| 3 | MaThietBi | int | 4 | 10 | 0 | YES | NO |  |
| 4 | MaNguoiDungMay | char | 6 | 0 | 0 | YES | NO |  |
| 5 | MaNhanVien | char | 6 | 0 | 0 | YES | NO |  |
| 6 | Nguon | char | 1 | 0 | 0 | NO | NO |  |
| 7 | LoaiSuKien | char | 1 | 0 | 0 | NO | NO | ('UNKNOWN') |
| 8 | MaSuKienNguon | char | 5 | 0 | 0 | YES | NO |  |
| 9 | MaYeuCauBoSung | char | 5 | 0 | 0 | YES | NO |  |
| 10 | LyDo | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 11 | CreatedBy | nvarchar | 100 | 0 | 0 | YES | NO |  |
| 12 | CreatedAt | datetime2 | 6 | 19 | 0 | NO | NO | (sysdatetime()) |
| 13 | DotDongBoId | bigint | 8 | 19 | 0 | YES | NO |  |

### dbo.KyChamCong

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | MaKy | varchar | 7 | 0 | 0 | NO | NO |  |
| 3 | Nam | smallint | 2 | 5 | 0 | NO | NO |  |
| 4 | Thang | tinyint | 1 | 3 | 0 | NO | NO |  |
| 5 | TuNgay | date | 3 | 10 | 0 | NO | NO |  |
| 6 | DenNgay | date | 3 | 10 | 0 | NO | NO |  |
| 7 | TrangThai | char | 1 | 0 | 0 | NO | NO | ('O') |
| 8 | NgayChot | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 9 | NguoiChot | varchar | 50 | 0 | 0 | YES | NO |  |
| 10 | NgayKhoa | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 11 | NguoiKhoa | varchar | 50 | 0 | 0 | YES | NO |  |
| 12 | GhiChu | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 13 | CreatedAt | datetime2 | 6 | 19 | 0 | NO | NO | (sysdatetime()) |
| 14 | CreatedBy | varchar | 50 | 0 | 0 | YES | NO |  |
| 15 | UpdatedAt | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 16 | UpdatedBy | varchar | 50 | 0 | 0 | YES | NO |  |

### dbo.LichSuChotCong

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | KyChamCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | HanhDong | varchar | 15 | 0 | 0 | NO | NO |  |
| 4 | TrangThaiTruoc | varchar | 20 | 0 | 0 | NO | NO |  |
| 5 | TrangThaiSau | varchar | 20 | 0 | 0 | NO | NO |  |
| 6 | PhienBanChot | int | 4 | 10 | 0 | NO | NO |  |
| 7 | NguoiThucHien | nvarchar | 200 | 0 | 0 | NO | NO |  |
| 8 | ThoiGian | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 9 | LyDo | nvarchar | 2000 | 0 | 0 | NO | NO |  |
| 10 | CorrelationId | uniqueidentifier | 16 | 0 | 0 | NO | NO | (newid()) |

### dbo.NgayLe

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | TenNgayLe | nvarchar | 300 | 0 | 0 | NO | NO |  |
| 3 | TuNgay | date | 3 | 10 | 0 | NO | NO |  |
| 4 | DenNgay | date | 3 | 10 | 0 | NO | NO |  |
| 5 | Nam | smallint | 2 | 5 | 0 | NO | NO |  |
| 6 | LoaiNgayLe | char | 1 | 0 | 0 | NO | NO |  |
| 7 | GhiChu | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 8 | TrangThai | bit | 1 | 1 | 0 | NO | NO | ((1)) |
| 9 | CreatedAt | datetime2 | 8 | 27 | 7 | NO | NO | (sysdatetime()) |
| 10 | CreatedBy | nvarchar | 100 | 0 | 0 | YES | NO |  |
| 11 | UpdatedAt | datetime2 | 8 | 27 | 7 | YES | NO |  |
| 12 | UpdatedBy | nvarchar | 100 | 0 | 0 | YES | NO |  |

### dbo.NhanVienNghiPhep

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | MaNhanVien | char | 6 | 0 | 0 | NO | NO |  |
| 3 | MaBoPhan | char | 2 | 0 | 0 | YES | NO |  |
| 4 | MaChucVu | char | 4 | 0 | 0 | YES | NO |  |
| 5 | NgayDangKyLichNghi | date | 3 | 10 | 0 | NO | NO |  |
| 6 | TuNgay | datetime | 8 | 23 | 3 | NO | NO |  |
| 7 | DenNgay | datetime | 8 | 23 | 3 | NO | NO |  |
| 8 | LyDoNghi | nvarchar | -1 | 0 | 0 | NO | NO |  |
| 9 | LoaiNghiPhep | char | 2 | 0 | 0 | NO | NO |  |
| 10 | SoNgayNghi | numeric | 5 | 5 | 2 | NO | NO |  |
| 11 | NgayDuyet | datetime | 8 | 23 | 3 | YES | NO |  |
| 12 | NguoiDuyetDon | char | 6 | 0 | 0 | YES | NO |  |
| 13 | TinhTrang | char | 1 | 0 | 0 | NO | NO |  |
| 14 | CreatedBy | nvarchar | 40 | 0 | 0 | YES | NO |  |
| 15 | CreatedAt | datetime | 8 | 23 | 3 | YES | NO |  |
| 16 | UpdatedAt | nvarchar | 40 | 0 | 0 | YES | NO |  |
| 17 | UpdatedBy | datetime | 8 | 23 | 3 | YES | NO |  |

### dbo.PhanCongCa

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | NO |  |
| 2 | NgayLamViec | date | 3 | 10 | 0 | NO | NO |  |
| 3 | MaNhanVien | char | 6 | 0 | 0 | NO | NO |  |
| 4 | MaNhanVienThaThe | char | 6 | 0 | 0 | YES | NO |  |
| 5 | MaCa | char | 5 | 0 | 0 | NO | NO |  |
| 6 | MaLoaiNghiPhep | char | 2 | 0 | 0 | YES | NO |  |
| 7 | ToanCa | bit | 1 | 1 | 0 | YES | NO | ((1)) |
| 8 | MaBoPhan | char | 2 | 0 | 0 | YES | NO |  |
| 9 | MaChucVu | char | 4 | 0 | 0 | YES | NO |  |
| 10 | ThoiGianBatDau | datetime | 8 | 23 | 3 | NO | NO |  |
| 11 | ThoiGianKetThuc | datetime | 8 | 23 | 3 | NO | NO |  |
| 12 | GioCongChuan | numeric | 5 | 5 | 2 | NO | NO | ((8)) |
| 13 | HeSoCa | numeric | 5 | 3 | 2 | NO | NO | ((1)) |
| 14 | TrangThai | char | 1 | 0 | 0 | NO | NO | ('A') |
| 15 | NguonPhanCong | char | 1 | 0 | 0 | NO | NO | ('1') |
| 16 | GhiChu | nvarchar | 1000 | 0 | 0 | YES | NO |  |
| 17 | CreatedAt | datetime2 | 6 | 19 | 0 | NO | NO | (sysdatetime()) |
| 18 | CreatedBy | varchar | 50 | 0 | 0 | YES | NO |  |
| 19 | UpdatedAt | datetime2 | 6 | 19 | 0 | YES | NO |  |
| 20 | UpdatedBy | varchar | 50 | 0 | 0 | YES | NO |  |
| 21 | IsLocked | bit | 1 | 1 | 0 | NO | NO | ((1)) |

### dbo.PheDuyetCongBoPhan

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | bigint | 8 | 19 | 0 | NO | YES |  |
| 2 | KyChamCongId | bigint | 8 | 19 | 0 | NO | NO |  |
| 3 | MaBoPhan | nvarchar | 100 | 0 | 0 | NO | NO |  |
| 4 | LanDuyet | int | 4 | 10 | 0 | NO | NO |  |
| 5 | DataVersion | bigint | 8 | 19 | 0 | NO | NO |  |
| 6 | TrangThai | varchar | 20 | 0 | 0 | NO | NO | ('PENDING') |
| 7 | TongNhanVien | int | 4 | 10 | 0 | NO | NO | ((0)) |
| 8 | NguoiDuyet | nvarchar | 200 | 0 | 0 | YES | NO |  |
| 9 | DuyetLuc | datetime2 | 7 | 23 | 3 | YES | NO |  |
| 10 | GhiChu | nvarchar | 2000 | 0 | 0 | YES | NO |  |
| 11 | CreatedAt | datetime2 | 7 | 23 | 3 | NO | NO | (sysutcdatetime()) |
| 12 | RowVer | timestamp | 8 | 0 | 0 | NO | NO |  |

### dbo.QuyTacDoiSoatCong

| # | Column | SQL type | Max length (bytes) | Precision | Scale | Nullable | Identity | Default |
|---:|---|---|---:|---:|---:|---|---|---|
| 1 | Id | int | 4 | 10 | 0 | NO | YES |  |
| 2 | MaQuyTac | varchar | 20 | 0 | 0 | NO | NO |  |
| 3 | TenQuyTac | nvarchar | 400 | 0 | 0 | NO | NO |  |
| 4 | NhomQuyTac | varchar | 30 | 0 | 0 | NO | NO |  |
| 5 | MoTa | nvarchar | 2000 | 0 | 0 | YES | NO |  |
| 6 | MucDo | varchar | 20 | 0 | 0 | NO | NO | ('WARNING') |
| 7 | ChanChotCong | bit | 1 | 1 | 0 | NO | NO | ((0)) |
| 8 | TuDongXuLy | bit | 1 | 1 | 0 | NO | NO | ((0)) |
| 9 | ThuTuKiemTra | int | 4 | 10 | 0 | NO | NO | ((100)) |
| 10 | KichHoat | bit | 1 | 1 | 0 | NO | NO | ((1)) |
| 11 | NgayTao | datetime2 | 7 | 23 | 3 | NO | NO | (sysdatetime()) |
| 12 | NgayCapNhat | datetime2 | 7 | 23 | 3 | YES | NO |  |

No computed columns or table triggers were returned for these 13 tables. SQL Server `timestamp` columns are rowversion types.

## Keys and unique constraints

- **BangChamCongNgay.PK_BangChamCongNgay** — PRIMARY KEY: Id
- **BangChamCongNgay.UQ_BCCN_Ky_NhanVien_Ngay** — UNIQUE: KyChamCongId,MaNhanVien,NgayChamCong
- **CongThangSnapshot.PK_CongThangSnapshot** — PRIMARY KEY: Id
- **CongThangSnapshot.UQ_CongSnap_Key** — UNIQUE: KyChamCongId,PhienBanChot,MaNhanVien,MaBoPhan
- **DieuChinhChamCong.PK_DieuChinhChamCong** — PRIMARY KEY: Id
- **DoiSoatCong.PK_DoiSoatCong** — PRIMARY KEY: Id
- **DoiSoatCongChiTiet.PK_DoiSoatCongChiTiet** — PRIMARY KEY: Id
- **DoiSoatCongChiTiet.UQ_DoiSoatCT_Issue** — UNIQUE: DoiSoatCongId,IssueKey
- **DuLieuChamCongGoc.PK_DuLieuChamCongGoc** — PRIMARY KEY: ThoiGianQuet,Id
- **KyChamCong.PK_KyChamCong** — PRIMARY KEY: Id
- **KyChamCong.UQ_KyChamCong_MaKy** — UNIQUE: MaKy
- **KyChamCong.UQ_KyChamCong_NamThang** — UNIQUE: Nam,Thang
- **LichSuChotCong.PK_LichSuChotCong** — PRIMARY KEY: Id
- **NgayLe.PK__NgayLe__3214EC07084219B1** — PRIMARY KEY: Id
- **NhanVienNghiPhep.PK__NhanVien__3214EC07A9E03D93** — PRIMARY KEY: Id
- **PhanCongCa.PK_PhanCongCa** — PRIMARY KEY: NgayLamViec,Id
- **PheDuyetCongBoPhan.PK_PheDuyetCongBoPhan** — PRIMARY KEY: Id
- **PheDuyetCongBoPhan.UQ_PheDuyet_Version** — UNIQUE: KyChamCongId,MaBoPhan,LanDuyet
- **QuyTacDoiSoatCong.PK__QuyTacDo__3214EC07B4F2D7E5** — PRIMARY KEY: Id
- **QuyTacDoiSoatCong.UQ_QuyTacDoiSoatCong_MaQuyTac** — UNIQUE: MaQuyTac

## Foreign keys

- **BangChamCongThang.FK_BangChamCongThang_KyChamCong** — KyChamCongId -> dbo.KyChamCong.Id
- **CongThangSnapshot.FK_CongSnap_Ky** — KyChamCongId -> dbo.KyChamCong.Id
- **DieuChinhChamCong.FK_DieuChinh_Issue** — DoiSoatChiTietId -> dbo.DoiSoatCongChiTiet.Id
- **DoiSoatCong.FK_DoiSoatCong_Ky** — KyChamCongId -> dbo.KyChamCong.Id
- **DoiSoatCongChiTiet.FK_DoiSoatCT_Run** — DoiSoatCongId -> dbo.DoiSoatCong.Id
- **LichSuChotCong.FK_LichSuChotCong_Ky** — KyChamCongId -> dbo.KyChamCong.Id
- **PheDuyetCongBoPhan.FK_PheDuyet_Ky** — KyChamCongId -> dbo.KyChamCong.Id

## Indexes

- **BangChamCongNgay.IX_BCCN_Ngay_BoPhan** — NgayChamCong,MaBoPhan,MaNhanVien,MaCa,SoPhutDiTre,SoPhutVeSom
- **BangChamCongNgay.PK_BangChamCongNgay** — UNIQUE Id
- **BangChamCongNgay.UQ_BCCN_Ky_NhanVien_Ngay** — UNIQUE KyChamCongId,MaNhanVien,NgayChamCong
- **CongThangSnapshot.IX_CongSnap_NV** — MaNhanVien,KyChamCongId,PhienBanChot
- **CongThangSnapshot.PK_CongThangSnapshot** — UNIQUE Id
- **CongThangSnapshot.UQ_CongSnap_Key** — UNIQUE KyChamCongId,PhienBanChot,MaNhanVien,MaBoPhan
- **DieuChinhChamCong.IX_DieuChinh_Issue** — DoiSoatChiTietId,TrangThai
- **DieuChinhChamCong.IX_DieuChinh_Pending** — TrangThai,NgayCong,MaNhanVien
- **DieuChinhChamCong.PK_DieuChinhChamCong** — UNIQUE Id
- **DoiSoatCong.IX_DoiSoatCong_Ky** — KyChamCongId,Id
- **DoiSoatCong.PK_DoiSoatCong** — UNIQUE Id
- **DoiSoatCongChiTiet.IX_DoiSoatCT_NVNgay** — MaNhanVien,NgayCong,MaQuyTacId,TrangThai
- **DoiSoatCongChiTiet.IX_DoiSoatCT_RunStatus** — DoiSoatCongId,TrangThai,MucDo
- **DoiSoatCongChiTiet.PK_DoiSoatCongChiTiet** — UNIQUE Id
- **DoiSoatCongChiTiet.UQ_DoiSoatCT_Issue** — UNIQUE DoiSoatCongId,IssueKey
- **DuLieuChamCongGoc.IX_CC_Log_NhanVien** — MaNhanVien,ThoiGianQuet,Nguon,LoaiSuKien,MaThietBi
- **DuLieuChamCongGoc.PK_DuLieuChamCongGoc** — UNIQUE ThoiGianQuet,Id
- **KyChamCong.PK_KyChamCong** — UNIQUE Id
- **KyChamCong.UQ_KyChamCong_MaKy** — UNIQUE MaKy
- **KyChamCong.UQ_KyChamCong_NamThang** — UNIQUE Nam,Thang
- **LichSuChotCong.IX_LichSuChotCong_KyTime** — KyChamCongId,ThoiGian
- **LichSuChotCong.PK_LichSuChotCong** — UNIQUE Id
- **NgayLe.PK__NgayLe__3214EC07084219B1** — UNIQUE Id
- **NhanVienNghiPhep.PK__NhanVien__3214EC07A9E03D93** — UNIQUE Id
- **NhanVienNghiPhep.UQ_NhanVienNghiPhep** — UNIQUE MaNhanVien,NgayDangKyLichNghi
- **PhanCongCa.IX_PhanCongCa_BoPhan_Ngay** — MaBoPhan,NgayLamViec
- **PhanCongCa.IX_PhanCongCa_BoPhan_Ngay_NhanVien** — MaBoPhan,NgayLamViec,MaNhanVien
- **PhanCongCa.IX_PhanCongCa_KiemTraNghi** — MaNhanVien,ThoiGianBatDau,ThoiGianKetThuc,MaCa,TrangThai,NgayLamViec
- **PhanCongCa.IX_PhanCongCa_MaBoPhan_NgayLamViec** — MaBoPhan,NgayLamViec
- **PhanCongCa.IX_PhanCongCa_MaCa_Ngay** — MaCa,NgayLamViec
- **PhanCongCa.IX_PhanCongCa_MaNhanVien_NgayLamViec** — MaNhanVien,NgayLamViec
- **PhanCongCa.IX_PhanCongCa_NhanVien_Ngay** — MaNhanVien,NgayLamViec
- **PhanCongCa.PK_PhanCongCa** — UNIQUE NgayLamViec,Id
- **PhanCongCa.UQ_PhanCongCa_NhanVien_NgayLamViec** — UNIQUE FILTER ([TrangThai]<>'D') NgayLamViec,MaNhanVien,Id
- **PheDuyetCongBoPhan.IX_PheDuyet_KyStatus** — KyChamCongId,TrangThai
- **PheDuyetCongBoPhan.PK_PheDuyetCongBoPhan** — UNIQUE Id
- **PheDuyetCongBoPhan.UQ_PheDuyet_Version** — UNIQUE KyChamCongId,MaBoPhan,LanDuyet
- **QuyTacDoiSoatCong.PK__QuyTacDo__3214EC07B4F2D7E5** — UNIQUE Id
- **QuyTacDoiSoatCong.UQ_QuyTacDoiSoatCong_MaQuyTac** — UNIQUE MaQuyTac

## Check constraints

- **BangChamCongNgay.CK_BCCN_Log** — ([GioVaoThucTe] IS NULL OR [GioRaThucTe] IS NULL OR [GioRaThucTe]>=[GioVaoThucTe])
- **BangChamCongNgay.CK_BCCN_SoPhutKhongAm** — ([SoPhutCongChuan]>=(0) AND [SoPhutNghiGiuaCa]>=(0) AND [SoLuotQuet]>=(0) AND [SoPhutDiTre]>=(0) AND [SoPhutVeSom]>=(0) AND [SoPhutLamViecThucTe]>=(0) AND [SoPhutCongHopLe]>=(0) AND [SoPhutTangCa]>=(0) AND [SoPhutTangCaDuyet]>=(0) AND [SoPhutQuaDem]>=(0))
- **CongThangSnapshot.CK_CongSnap_NonNegative** — ([CongChuan]>=(0) AND [CongThucTe]>=(0) AND [CongPhep]>=(0) AND [CongLe]>=(0) AND [GioOT]>=(0) AND [PhutDiMuon]>=(0) AND [PhutVeSom]>=(0))
- **CongThangSnapshot.CK_CongSnap_Version** — ([PhienBanChot]>(0))
- **DieuChinhChamCong.CK_DieuChinh_Status** — ([TrangThai]='CANCELLED' OR [TrangThai]='APPLIED' OR [TrangThai]='REJECTED' OR [TrangThai]='APPROVED' OR [TrangThai]='PENDING')
- **DieuChinhChamCong.CK_DieuChinh_Time** — ([GioInMoi] IS NULL OR [GioOutMoi] IS NULL OR [GioOutMoi]>=[GioInMoi])
- **DieuChinhChamCong.CK_DieuChinh_Type** — ([LoaiDieuChinh]='OTHER' OR [LoaiDieuChinh]='WORK_MINUTES' OR [LoaiDieuChinh]='CHANGE_SHIFT' OR [LoaiDieuChinh]='CHANGE_OUT' OR [LoaiDieuChinh]='CHANGE_IN' OR [LoaiDieuChinh]='ADD_OUT' OR [LoaiDieuChinh]='ADD_IN')
- **DoiSoatCong.CK_DoiSoatCong_Count** — ([TongNhanVien]>=(0) AND [TongBatThuong]>=(0))
- **DoiSoatCong.CK_DoiSoatCong_LanChay** — ([LanChay]>(0))
- **DoiSoatCong.CK_DoiSoatCong_PhamVi** — ([PhamVi]='INCREMENTAL' OR [PhamVi]='EMPLOYEE' OR [PhamVi]='DEPARTMENT' OR [PhamVi]='PERIOD')
- **DoiSoatCong.CK_DoiSoatCong_Status** — ([TrangThai]='CANCELLED' OR [TrangThai]='FAILED' OR [TrangThai]='COMPLETED' OR [TrangThai]='RUNNING')
- **DoiSoatCongChiTiet.CK_DoiSoatCT_Level** — ([MucDo]='INFO' OR [MucDo]='WARNING' OR [MucDo]='CRITICAL')
- **DoiSoatCongChiTiet.CK_DoiSoatCT_Status** — ([TrangThai]='SUPERSEDED' OR [TrangThai]='ACCEPTED' OR [TrangThai]='RESOLVED' OR [TrangThai]='IN_REVIEW' OR [TrangThai]='OPEN')
- **KyChamCong.CK_KyChamCong_MaKy** — ([MaKy]=concat(CONVERT([varchar](4),[Nam]),'-',right('0'+CONVERT([varchar](2),[Thang]),(2))))
- **KyChamCong.CK_KyChamCong_Ngay** — ([TuNgay]<=[DenNgay])
- **KyChamCong.CK_KyChamCong_Thang** — ([Thang]>=(1) AND [Thang]<=(12))
- **KyChamCong.CK_KyChamCong_TrangThai** — ([TrangThai]='L' OR [TrangThai]='C' OR [TrangThai]='R' OR [TrangThai]='O')
- **LichSuChotCong.CK_LichSuChotCong_Action** — ([HanhDong]='RECLOSE' OR [HanhDong]='REOPEN' OR [HanhDong]='CLOSE')
- **LichSuChotCong.CK_LichSuChotCong_Version** — ([PhienBanChot]>=(0))
- **NgayLe.CK_NgayLe_KhoangNgay** — ([DenNgay]>=[TuNgay])
- **PheDuyetCongBoPhan.CK_PheDuyet_Lan** — ([LanDuyet]>(0) AND [TongNhanVien]>=(0))
- **PheDuyetCongBoPhan.CK_PheDuyet_Status** — ([TrangThai]='INVALIDATED' OR [TrangThai]='REJECTED' OR [TrangThai]='APPROVED' OR [TrangThai]='PENDING')
- **QuyTacDoiSoatCong.CK_QuyTacDoiSoatCong_MucDo** — ([MucDo]='INFO' OR [MucDo]='WARNING' OR [MucDo]='CRITICAL')
- **QuyTacDoiSoatCong.CK_QuyTacDoiSoatCong_Nhom** — ([NhomQuyTac]='HOLIDAY' OR [NhomQuyTac]='SUMMARY' OR [NhomQuyTac]='EMPLOYEE' OR [NhomQuyTac]='OVERTIME' OR [NhomQuyTac]='LEAVE' OR [NhomQuyTac]='SHIFT' OR [NhomQuyTac]='TIME' OR [NhomQuyTac]='PUNCH')

## Triggers

- None found.

## Relevant stored procedures

- **dbo.sp_BaoCaoCaLamViec_Thang** — references PhanCongCa
- **dbo.sp_TinhBangChamCongNgay** — references BangChamCongNgay; references DuLieuChamCongGoc; references KyChamCong; references NgayLe; references NhanVienNghiPhep; references PhanCongCa
- **dbo.sp_TinhChamCongHangLoat** — references BangChamCongNgay; references DuLieuChamCongGoc; references KyChamCong; references NgayLe; references NhanVienNghiPhep; references PhanCongCa
- **dbo.sp_TinhChamCongNgayTheoNhanVien** — references BangChamCongNgay; references DuLieuChamCongGoc; references KyChamCong; references NgayLe; references NhanVienNghiPhep; references PhanCongCa
- **dbo.spKiemTraDuLieu** — matching name; references BangChamCongNgay; references DuLieuChamCongGoc; references NgayLe; references NhanVien; references NhanVienNghiPhep; references PhanCongCa
- **dbo.usp_ChamCongThang** — references BangChamCongNgay; references NhanVienNghiPhep; references PhanCongCa

## Catalog limitations

`sys.sql_expression_dependencies` cannot expose dynamic-SQL or encrypted-module references. No user-data samples were selected for this inventory. Its initial catalog pass was read-only; a later authorized task widened `NgayKiemTraLanCuoi` to `datetime2(3)` and altered `dbo.sp_TinhChamCongHangLoat` in local DEV. No Azure database operation was performed.
