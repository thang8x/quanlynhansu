# ĐẶC TẢ BACKEND MODULE XẾP CA / PHÂN CÔNG CA

## 1. Mục tiêu

Tài liệu này dùng cho AI Agent/Codex để triển khai backend module **Xếp ca / Phân công ca** trong project HRMS hiện tại.

Module hỗ trợ:
- Quản lý ca làm việc.
- Phân công ca theo ngày.
- Phân công hàng loạt.
- Áp dụng mẫu lịch.
- Tra cứu lịch tuần/tháng.
- Đổi ca và duyệt đổi ca.
- Khóa lịch.
- Hỗ trợ ca qua ngày.
- Cung cấp dữ liệu đầu vào cho Chấm công.

**Nguyên tắc:** Xếp ca xác định lịch dự kiến; Chấm công xác định thực tế. Không tính công, OT hoặc lương trong module này.

---

## 2. Kiến trúc bắt buộc

Project hiện tại:
- ASP.NET Core
- ADO.NET
- SQL Server
- HotChocolate GraphQL
- JWT + `[Authorize]`
- Role/Permission
- DTO/Response DTO dùng chung
- SQL tách file/query XML theo pattern hiện tại.

AI Agent phải đọc source trước khi code và tái sử dụng pattern của các module `NhanVien`, `HopDongLaoDong`, `TiepNhanNhanSu`.

Không tự tạo kiến trúc mới, không thêm EF nếu project đang dùng ADO.NET, không tạo Foreign Key.

---

## 3. Cấu trúc module đề xuất

```text
Controller/
└── XepCa/
    ├── XepCaQueries.cs
    └── XepCaMutations.cs

DTO/
└── XepCa/
    ├── CaLamViecDto.cs
    ├── NhanVienXepCaDto.cs
    ├── PhanCongCaDto.cs
    ├── LichLamViecMauDto.cs
    ├── YeuCauDoiCaDto.cs
    ├── XepCaFilterDto.cs
    ├── PhanCongCaInput.cs
    ├── PhanCongHangLoatInput.cs
    ├── ApDungMauLichInput.cs
    └── YeuCauDoiCaInput.cs

Sq/
└── XepCa/
    ├── CaLamViec/
    ├── PhanCongCa/
    ├── LichLamViecMau/
    └── YeuCauDoiCa/
```

Nếu project hiện tại dùng cấu trúc khác thì giữ nguyên cấu trúc đó.

---

## 4. Database

Các bảng chính:

```text
CaLamViec
LichLamViecMau
PhanCongCa
YeuCauDoiCa
```

Tham chiếu:

```text
NhanVien
NhanVienCongViec
BoPhan
ChucVu
```

Không tạo Foreign Key. Liên kết bằng JOIN.

---

## 5. CaLamViec

Các trường chính:

```text
MaCa
TenCa
KyHieuCa
LoaiHinhLamViec
LoaiCa
GioBatDau
GioKetThuc
QuaNgay
SoGioLam
SoPhutNghi
TinhCaDem
ChoPhepOT
TinhNgayLe
MaBoPhan
IsActive
CreatedAt
CreatedBy
UpdatedAt
UpdatedBy
```

Quy ước:

```text
LoaiHinhLamViec:
1 = Hanh chinh
2 = Xoay ca

LoaiCa:
A = Ca sang
D = Ca hanh chinh
M = Ca chieu
N = Ca toi
O = Ngay nghi khong tinh luong
P = Ngay nghi co tinh luong

QuaNgay:
0 = Khong qua ngay
1 = Ket thuc ngay hom sau
```

Ví dụ:

```text
LT3
22:00 -> 06:00
QuaNgay = 1
```

Backend phải tạo:

```text
NgayBatDau = NgayLamViec
NgayKetThuc = NgayLamViec + 1
```

---

## 6. PhanCongCa

Các trường:

```text
Id
NgayLamViec
MaNhanVien
MaCa
MaBoPhan
MaChucVu
NgayBatDau
GioBatDau
NgayKetThuc
GioKetThuc
TrangThai
NguonPhanCong
GhiChu
CreatedAt
CreatedBy
UpdatedAt
UpdatedBy
```

`NgayLamViec` là ngày nghiệp vụ.

Ví dụ ca đêm:

```text
NgayLamViec = 2026-10-03
NgayBatDau = 2026-10-03
GioBatDau = 22:00
NgayKetThuc = 2026-10-04
GioKetThuc = 06:00
```

---

## 7. Snapshot thời gian ca

Khi tạo `PhanCongCa`, copy thời gian từ `CaLamViec`.

Lịch cũ không được thay đổi nếu master ca thay đổi.

Hiển thị lịch sử phải lấy:

```text
PhanCongCa.NgayBatDau
PhanCongCa.GioBatDau
PhanCongCa.NgayKetThuc
PhanCongCa.GioKetThuc
```

Không dùng lại `CaLamViec.GioBatDau/GioKetThuc` để thay thế snapshot lịch sử.

---

## 8. Trạng thái PhanCongCa

```text
1 = Nhap
2 = DaPhanCong
3 = DaXacNhan
4 = DaKhoa
5 = Huy
```

Workflow:

```text
Nhap:
    Edit/Delete/Confirm

DaPhanCong:
    Edit/Confirm/Cancel

DaXacNhan:
    View/RequestAdjustment

DaKhoa:
    View only

Huy:
    View only
```

Không update/delete trực tiếp lịch đã khóa.

---

## 9. NguonPhanCong

```text
1 = HOD
2 = Auto
3 = Import
4 = DieuChinh
```

---

## 10. Nhân viên hành chính

`LoaiHinhLamViec = 1` là hành chính.

Không bắt buộc tạo `PhanCongCa` hàng ngày.

Không tự động tạo 365 record/năm nếu nghiệp vụ không yêu cầu.

Không cho phân công ca xoay cho nhân viên hành chính.

Ví dụ lỗi:

```json
{
  "isResults": false,
  "message": "Nhan vien hanh chinh khong duoc phan cong ca xoay",
  "data": null
}
```

---

## 11. Nhân viên xoay ca

`LoaiHinhLamViec = 2` được phân công ca.

Ca phải lấy từ `CaLamViec`, không hard-code danh sách ca trong C#.

---

# 12. API Query

## 12.1 GetCaLamViec

Filter:

```text
maBoPhan
loaiHinhLamViec
isActive
```

Chỉ trả ca active cho màn hình phân công.

---

## 12.2 GetNhanVienXepCa

Input:

```text
maBoPhan
maNhanVien
keyword
loaiHinhLamViec
isActive
```

JOIN:

```text
NhanVien
NhanVienCongViec
BoPhan
ChucVu
```

Trả:

```text
MaNhanVien
HoTen
MaBoPhan
TenBoPhan
MaChucVu
TenChucVu
LoaiHinhLamViec
IsActive
```

Chỉ cho nhân viên đang hoạt động.

---

## 12.3 GetPhanCongCa

Input:

```text
tuNgay
denNgay
maBoPhan
maNhanVien
trangThai
```

GraphQL dự kiến:

```graphql
query GetPhanCongCa(
    $tuNgay: Date!
    $denNgay: Date!
    $maBoPhan: String
    $maNhanVien: String
) {
    phanCongCa(
        tuNgay: $tuNgay
        denNgay: $denNgay
        maBoPhan: $maBoPhan
        maNhanVien: $maNhanVien
    ) {
        isResults
        message
        data {
            id
            ngayLamViec
            maNhanVien
            hoTen
            maBoPhan
            tenBoPhan
            maChucVu
            tenChucVu
            maCa
            tenCa
            kyHieuCa
            ngayBatDau
            gioBatDau
            ngayKetThuc
            gioKetThuc
            quaNgay
            trangThai
            nguonPhanCong
            ghiChu
        }
    }
}
```

SQL bắt buộc:

```sql
WHERE NgayLamViec >= @TuNgay
  AND NgayLamViec < @DenNgay
```

Không dùng `YEAR()` hoặc `MONTH()` trong điều kiện lọc chính.

---

## 12.4 GetPhanCongCaTheoTuan

Input:

```text
ngayBatDauTuan
maBoPhan
```

Backend tính:

```text
tuNgay = ngayBatDauTuan
denNgay = ngayBatDauTuan + 7 ngày
```

Một API trả toàn bộ tuần, không gọi 7 API.

---

## 12.5 GetPhanCongCaTheoThang

Input:

```text
nam
thang
maBoPhan
```

Chuyển thành:

```text
TuNgay = ngày đầu tháng
DenNgay = ngày đầu tháng kế tiếp
```

Sau đó query:

```sql
NgayLamViec >= @TuNgay
AND NgayLamViec < @DenNgay
```

---

# 13. API Mutation

Các mutation tối thiểu:

```text
CreatePhanCongCa
UpdatePhanCongCa
DeletePhanCongCa
ConfirmPhanCongCa
LockPhanCongCa
CreatePhanCongHangLoat
CreateLichLamViecMau
UpdateLichLamViecMau
DeleteLichLamViecMau
ApplyLichLamViecMau
CreateYeuCauDoiCa
ApproveYeuCauDoiCa
RejectYeuCauDoiCa
CancelYeuCauDoiCa
```

Tên GraphQL thực tế phải theo convention hiện tại.

---

# 14. CreatePhanCongCa

Input:

```text
maNhanVien
ngayLamViec
maCa
ghiChu
```

Backend:

1. Validate nhân viên.
2. Validate active.
3. Validate ca.
4. Validate ca active.
5. Validate loại hình làm việc.
6. Kiểm tra conflict.
7. Kiểm tra nghỉ phép nếu module Phép đã có.
8. Snapshot thời gian ca.
9. Insert.
10. Return DTO.

Không tin validation từ frontend.

---

# 15. Kiểm tra duplicate

Trước khi insert:

```sql
SELECT TOP 1 1
FROM dbo.PhanCongCa
WHERE MaNhanVien = @MaNhanVien
  AND NgayLamViec = @NgayLamViec
  AND TrangThai <> '5'
```

Nếu có:

```text
Nhan vien da duoc phan cong ca trong ngay
```

Không silently overwrite.

---

# 16. Stored Procedure / C#

C#:

- GraphQL input.
- Authorization.
- Permission.
- Validation.
- Gọi Data Access.
- Mapping DTO.

SQL/Stored Procedure:

- Insert/update/delete.
- Transaction.
- Bulk.
- Template.
- Duplicate protection ở database.

Không tạo một stored procedure khổng lồ cho toàn module.

---

# 17. Create Stored Procedure

Tên đề xuất:

```text
sp_PhanCongCa_Create
```

Input:

```text
@NgayLamViec
@MaNhanVien
@MaCa
@GhiChu
@NguonPhanCong
@CreatedBy
```

Flow:

```text
GraphQL
   ↓
Validation
   ↓
Data Access
   ↓
sp_PhanCongCa_Create
   ↓
SQL Transaction
   ↓
Response
```

---

# 18. Update / Delete

`UpdatePhanCongCa` chỉ cho phép trạng thái:

```text
1
2
```

Không update trực tiếp:

```text
3
4
5
```

Lịch đã xác nhận/khoá phải đi qua nghiệp vụ điều chỉnh.

`DeletePhanCongCa` không xóa vật lý lịch đã xác nhận/khoá nếu nghiệp vụ yêu cầu audit; chuyển trạng thái `5 = Huy`.

---

# 19. Confirm / Lock

## Confirm

Chuyển trạng thái theo workflow hiện tại của project.

## Lock

Tên:

```text
LockPhanCongCa
```

Có thể khóa:

```text
Một nhân viên
Một bộ phận
Một khoảng ngày
```

Lock phải chạy transaction.

---

# 20. Phân công hàng loạt

Mutation:

```text
CreatePhanCongHangLoat
```

Input:

```text
maBoPhan
danhSachMaNhanVien[]
tuNgay
denNgay
maCa
nguonPhanCong
ghiChu
```

Backend:

1. Validate bộ phận.
2. Validate nhân viên.
3. Validate active.
4. Validate ca.
5. Detect duplicate.
6. Kiểm tra conflict.
7. Insert transaction.
8. Trả kết quả chi tiết.

Không thực hiện hàng nghìn round-trip INSERT từ C#.

Ưu tiên pattern hiện có hoặc:

```text
TVP
Stored Procedure
Bulk Insert
```

---

# 21. Response bulk

```json
{
  "isResults": true,
  "message": "Phan cong thanh cong",
  "data": {
    "tongSo": 21,
    "thanhCong": 18,
    "thatBai": 3,
    "loi": [
      {
        "maNhanVien": "NV0004",
        "ngayLamViec": "2026-10-03",
        "message": "Nhan vien da co lich"
      }
    ]
  }
}
```

Frontend phải biết lỗi theo từng nhân viên/ngày.

---

# 22. Mẫu lịch

Bảng:

```text
LichLamViecMau
```

Ví dụ:

```text
LT_TUAN_A

Thu 2 -> LT1
Thu 3 -> LT1
Thu 4 -> LT2
Thu 5 -> LT2
Thu 6 -> LT3
Thu 7 -> OFF
Chu nhat -> OFF
```

API:

```text
GetLichLamViecMau
CreateLichLamViecMau
UpdateLichLamViecMau
DeleteLichLamViecMau
ApplyLichLamViecMau
```

---

# 23. ApplyLichLamViecMau

Input:

```text
maMau
danhSachMaNhanVien[]
tuNgay
denNgay
```

Backend:

1. Load template.
2. Load employees.
3. Generate date range.
4. Xác định thứ.
5. Lấy ca.
6. Validate.
7. Detect duplicate.
8. Snapshot.
9. Insert transaction.
10. Return chi tiết.

Không loop từng record với một database round-trip.

---

# 24. Đổi ca

Bảng:

```text
YeuCauDoiCa
```

Các API:

```text
CreateYeuCauDoiCa
GetYeuCauDoiCa
ApproveYeuCauDoiCa
RejectYeuCauDoiCa
CancelYeuCauDoiCa
```

Trạng thái:

```text
1 = ChoDuyet
2 = DaDuyet
3 = TuChoi
4 = Huy
```

---

# 25. CreateYeuCauDoiCa

Input:

```text
ngayLamViec
maNhanVienDoi
maCaMoi
lyDo
```

`MaNhanVienYeuCau` phải lấy từ JWT.

Không nhận người yêu cầu từ frontend.

---

# 26. ApproveYeuCauDoiCa

Backend:

1. Check permission HOD/Manager theo hệ thống hiện tại.
2. Load request.
3. Kiểm tra trạng thái.
4. Kiểm tra hai nhân viên.
5. Kiểm tra lịch hiện tại.
6. Update lịch.
7. Update request.
8. Ghi `NguoiDuyet`.
9. Ghi `NgayDuyet`.
10. Commit transaction.

Không duyệt request đã xử lý.

---

# 27. Authorization / Permission

Tái sử dụng authorization hiện tại.

Permission đề xuất:

```text
XEPCA_VIEW
XEPCA_CREATE
XEPCA_UPDATE
XEPCA_DELETE
XEPCA_CONFIRM
XEPCA_LOCK
XEPCA_BULK
XEPCA_TEMPLATE
XEPCA_SWAP
XEPCA_APPROVE
```

Không hard-code role nếu project đã có Permission service.

---

# 28. JWT / Audit

Không nhận từ frontend:

```text
CreatedBy
UpdatedBy
NguoiDuyet
MaNhanVienYeuCau
```

Lấy từ JWT claims theo cơ chế hiện tại.

Audit:

```text
CreatedAt
CreatedBy
UpdatedAt
UpdatedBy
NguoiDuyet
NgayDuyet
```

---

# 29. Permission theo bộ phận

Nếu HOD chỉ được thao tác bộ phận của mình:

```text
JWT
 ↓
MaNhanVien
 ↓
NhanVienCongViec
 ↓
MaBoPhan
```

Không tin `maBoPhan` gửi từ frontend.

---

# 30. Transaction bắt buộc

Các nghiệp vụ:

```text
CreatePhanCongHangLoat
ApplyLichLamViecMau
ApproveYeuCauDoiCa
LockPhanCongCa
```

phải transaction.

Nếu lỗi bước quan trọng:

```text
ROLLBACK
```

---

# 31. Partition

`PhanCongCa` partition theo:

```text
NgayLamViec
```

Backend không tạo partition.

Partition do:

```text
SQL Script
SQL Agent
sp_EnsurePartition_HR_Ngay
```

quản lý.

Backend chỉ query theo khoảng ngày.

---

# 32. Performance

Bắt buộc:

```sql
WHERE NgayLamViec >= @TuNgay
  AND NgayLamViec < @DenNgay
```

Không:

```sql
WHERE YEAR(NgayLamViec) = @Nam
```

Không:

```sql
WHERE MONTH(NgayLamViec) = @Thang
```

Không load toàn bộ `PhanCongCa` rồi filter bằng C#.

---

# 33. Index

Thiết kế backend phải tận dụng:

```text
PK_PhanCongCa
UX_PhanCongCa_NhanVien_Ngay
IX_PhanCongCa_BoPhan_Ngay
IX_PhanCongCa_Ca_Ngay
```

Các truy vấn chính:

```text
MaNhanVien + NgayLamViec
MaBoPhan + NgayLamViec
MaCa + NgayLamViec
```

---

# 34. SQL Query

Không viết raw SQL trong C# nếu project hiện tại dùng SQL file/XML.

Ví dụ file:

```text
Sq/XepCa/PhanCongCa/GetPhanCongCa.sql
Sq/XepCa/PhanCongCa/CreatePhanCongCa.sql
Sq/XepCa/PhanCongCa/UpdatePhanCongCa.sql
Sq/XepCa/PhanCongCa/DeletePhanCongCa.sql
Sq/XepCa/PhanCongCa/LockPhanCongCa.sql
Sq/XepCa/PhanCongCa/CreatePhanCongHangLoat.sql
```

Tuân thủ SQL loader hiện tại.

---

# 35. JOIN mẫu

```sql
SELECT
    pc.Id,
    pc.NgayLamViec,
    pc.MaNhanVien,
    nv.Ho,
    nv.TenDem,
    nv.Ten,
    pc.MaBoPhan,
    bp.TenBoPhan,
    pc.MaChucVu,
    cv.TenChucVu,
    pc.MaCa,
    ca.TenCa,
    ca.KyHieuCa,
    pc.NgayBatDau,
    pc.GioBatDau,
    pc.NgayKetThuc,
    pc.GioKetThuc,
    ca.QuaNgay,
    pc.TrangThai,
    pc.NguonPhanCong,
    pc.GhiChu
FROM dbo.PhanCongCa pc
INNER JOIN dbo.NhanVien nv
    ON nv.MaNhanVien = pc.MaNhanVien
LEFT JOIN dbo.NhanVienCongViec nvcv
    ON nvcv.MaNhanVien = pc.MaNhanVien
   AND nvcv.IsActive = 1
LEFT JOIN dbo.BoPhan bp
    ON bp.MaBoPhan = pc.MaBoPhan
LEFT JOIN dbo.ChucVu cv
    ON cv.MaChucVu = pc.MaChucVu
LEFT JOIN dbo.CaLamViec ca
    ON ca.MaCa = pc.MaCa
WHERE pc.NgayLamViec >= @TuNgay
  AND pc.NgayLamViec < @DenNgay;
```

Điều chỉnh tên cột theo database thực tế.

**Lưu ý:** thời gian lịch sử phải lấy từ `PhanCongCa`, không lấy giờ master từ `CaLamViec`.

---

# 36. Response chuẩn

Tất cả API dùng response hiện có:

```json
{
  "isResults": true,
  "message": "",
  "data": []
}
```

Lỗi nghiệp vụ:

```json
{
  "isResults": false,
  "message": "Nhan vien da co lich lam viec trong ngay",
  "data": null
}
```

Không tạo response riêng cho Xếp ca.

---

# 37. Exception

Production không trả:

```text
StackTrace
SQL Exception
Connection String
SQL Query
Database Server
```

Sử dụng exception/error middleware hiện có.

---

# 38. Chấm công Integration

Chấm công đọc:

```text
PhanCongCa
```

theo:

```text
MaNhanVien
NgayLamViec
```

Lấy:

```text
MaCa
GioBatDau
GioKetThuc
TinhCaDem
ChoPhepOT
```

Xếp ca không tính:

```text
Cong thuc te
OT
Luong
BHXH
TNCN
```

---

# 39. Validation bắt buộc

Phải kiểm tra:

```text
NhanVien tồn tại
NhanVien active
Ca tồn tại
Ca active
LoaiHinhLamViec phù hợp
Duplicate lịch
Lịch đã khóa
Ngày hợp lệ
Quyền người dùng
Quyền bộ phận
Nghỉ phép nếu có module
```

---

# 40. Error messages

Có thể dùng chuẩn không dấu hiện tại:

```text
Nhan vien khong ton tai
Nhan vien khong con hoat dong
Ca lam viec khong ton tai
Ca lam viec da ngung su dung
Nhan vien da co lich trong ngay
Lich lam viec da khoa
Khong co quyen thuc hien thao tac
Yeu cau doi ca khong ton tai
Yeu cau doi ca da duoc xu ly
Khong the phan cong ca cho nhan vien hanh chinh
```

---

# 41. Test bắt buộc

## Ca thường

```text
LT1
06:00 -> 14:00
```

`NgayKetThuc = NgayLamViec`.

## Ca qua ngày

```text
LT3
22:00 -> 06:00
```

`NgayKetThuc = NgayLamViec + 1`.

## Duplicate

Cùng:

```text
MaNhanVien
NgayLamViec
```

=> Reject.

## Inactive employee

=> Reject.

## Inactive shift

=> Reject.

## Locked schedule

=> Reject update/delete.

## Bulk

```text
10 nhân viên x 7 ngày
```

=> xử lý theo transaction/bulk pattern, không 70 round-trip.

## Partition filter

SQL phải dùng:

```text
>= @TuNgay
< @DenNgay
```

---

# 42. Acceptance Criteria

- [ ] GetCaLamViec
- [ ] GetNhanVienXepCa
- [ ] GetPhanCongCa
- [ ] GetPhanCongCaTheoTuan
- [ ] GetPhanCongCaTheoThang
- [ ] CreatePhanCongCa
- [ ] UpdatePhanCongCa
- [ ] Delete/CancelPhanCongCa
- [ ] Confirm
- [ ] Lock
- [ ] Bulk assignment
- [ ] CRUD mẫu lịch
- [ ] Apply mẫu lịch
- [ ] Create yêu cầu đổi ca
- [ ] Approve đổi ca
- [ ] Reject đổi ca
- [ ] Cancel đổi ca
- [ ] Authorization
- [ ] Permission
- [ ] Audit
- [ ] Transaction
- [ ] Validation
- [ ] Ca qua ngày
- [ ] Snapshot thời gian
- [ ] Partition-friendly query
- [ ] Không load toàn bộ lịch sử
- [ ] Không Foreign Key
- [ ] Không raw SQL trong C# nếu project dùng SQL file/XML
- [ ] Không thay đổi module khác
- [ ] Không tính công/lương

---

# 43. Quy trình AI Agent

### Bước 1
Đọc backend hiện tại.

### Bước 2
Tìm và đọc:

```text
NhanVien
HopDongLaoDong
TiepNhanNhanSu
```

### Bước 3
Xác định pattern:

```text
Query
Mutation
DTO
DataAccess
SQL
Response
Authorization
Permission
Exception
Transaction
```

### Bước 4
Đọc schema thực tế:

```text
CaLamViec
PhanCongCa
LichLamViecMau
YeuCauDoiCa
```

### Bước 5
Tạo DTO.

### Bước 6
Tạo SQL/query files.

### Bước 7
Tạo Query.

### Bước 8
Tạo Mutation.

### Bước 9
Tạo validation.

### Bước 10
Tạo transaction.

### Bước 11
Tích hợp authorization/permission.

### Bước 12
Build.

### Bước 13
Kiểm tra GraphQL schema.

### Bước 14
Test query/mutation.

### Bước 15
Không sửa module ngoài phạm vi.

---

# 44. Tuyệt đối không làm

1. Không tạo Entity Framework.
2. Không tạo repository pattern mới nếu project chưa có.
3. Không tạo Foreign Key.
4. Không đổi tên bảng/cột.
5. Không đổi module Chấm công.
6. Không đổi module Nhân viên.
7. Không đổi module Hợp đồng.
8. Không hard-code ca.
9. Không hard-code nhân viên.
10. Không load toàn bộ lịch sử.
11. Không dùng `YEAR()`/`MONTH()` cho filter chính.
12. Không tính công.
13. Không tính OT.
14. Không tính lương.
15. Không nhận audit từ frontend.
16. Không nhận người yêu cầu đổi ca từ frontend.
17. Không sửa lịch đã khóa.
18. Không overwrite duplicate.
19. Không trả stack trace production.
20. Không tạo partition từ API.
21. Không tạo mock API nếu frontend đã có mock/service.
22. Không phá GraphQL schema hiện tại.
23. Không refactor toàn bộ backend chỉ để thêm Xếp ca.

---

# 45. Kết quả cuối

Backend phải cung cấp API để các màn hình:

```text
XepCaView.vue
PhanCongCaView.vue
LichLamViecMauView.vue
YeuCauDoiCaView.vue
```

tích hợp trực tiếp.

Luồng:

```text
CaLamViec
    ↓
NhanVien
    ↓
XepCa
    ↓
PhanCongCa
    ↓
Chot/Khoa lich
    ↓
ChamCong
    ↓
OT
    ↓
Luong
```

Trong đó:

```text
XepCa     = LICH DU KIEN
ChamCong  = THUC TE
```

Không trộn hai nghiệp vụ.

---

# 46. Ghi chú cho AI Agent

Nếu tài liệu này khác source code hiện tại:

1. Ưu tiên source code hiện tại.
2. Giữ nguyên architecture.
3. Giữ nguyên naming convention.
4. Chỉ bổ sung phần cần thiết cho Xếp ca.
5. Không tự ý refactor toàn bộ backend.

Mục tiêu:

```text
XepCa Backend
=
On dinh
+
Transaction
+
Authorization
+
Audit
+
Partition-friendly
+
Hieu nang
+
Khong pha module hien tai
+
San sang tich hop ChamCong
```
