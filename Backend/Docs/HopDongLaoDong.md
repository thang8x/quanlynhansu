# Hợp đồng lao động V1

## Cấu trúc

Module theo cấu trúc đang dùng: `Controllers/HopDongLaoDong` →
`Services/HopDongLaoDong` → `Repositories/HopDongLaoDong` → `Sql/HopDongLaoDong`.
DTO nằm trong `Dto/HopDongLaoDong`. DI và GraphQL extensions đăng ký tại `Program.cs`.
SQL được nhúng bằng EmbeddedResource và đọc qua `LoadQuery`, giống module NhanVien/TuyenDung.
Vì repo hiện dùng `.sql`, module không thêm cơ chế đọc XML riêng.

## Thiết lập trước khi chạy với database

1. Chạy `Sql/HopDongLaoDong/HopDong_Deploy.sql` trên database đích sau khi kiểm tra dữ liệu hiện có.
   The deployment script creates tables if missing, unique indexes, foreign keys, the expiry index and the IsActive default.
   Không tự chạy migration khi khởi động API. Dữ liệu trùng hoặc tham chiếu sai làm migration thất bại.
  Script cũng thêm cột nullable `MaBoPhan` nếu bảng hợp đồng đã tồn tại. Tạo hợp đồng thường có thể truyền `maBoPhan`; mã được kiểm tra với `dbo.BoPhan` và lưu cùng hợp đồng. Tạo từ tiếp nhận lấy bộ phận từ `MaBoPhanDuKien`; danh sách hỗ trợ lọc theo `maBoPhan`.
2. Thêm cấu hình dưới đây, thay placeholder bằng mã nghiệp vụ thực tế:

```json
{
  "HopDong": {
    "MaxPageSize": 100,
    "ActiveEmployeeStatus": "<mã 1 ký tự>",
    "ProbationContractType": "<MaKey loại thử việc>"
  }
}
```

Thiếu cấu hình bắt buộc trả `HOPDONG_CONFIGURATION_REQUIRED`, không tự đoán mã đang dùng.
Loại hợp đồng và phụ cấp hiện tra `MasterCode.MaKey/TenGiaTri`; chức vụ tra `ChucVu`.
Nếu database dùng danh mục riêng, điều chỉnh joins và SQL validation trước khi triển khai.
NhanVien phải có khóa unique/primary trên MaNhanVien để FK hợp đồng hoạt động.
TiepNhanNhanSu cần cột MaNhanVien (đã được repository hiện tại sử dụng), CreatedAt/UpdatedAt/UpdatedBy theo hệ thống.

## API

| GraphQL field | Quyền |
| --- | --- |
| danhSachHopDong | HOPDONG_VIEW |
| lichSuHopDongLaoDong | HOPDONG_VIEW |
| thongTinHopDong | HOPDONG_VIEW |
| kiemTraThoiHanHopDong | HOPDONG_VIEW |
| createHopDong | HOPDONG_CREATE |
| suaHopDong | HOPDONG_CREATE |
| chuyenTrangThaiHopDong | HOPDONG_STATUS_UPDATE |
| createHopDongThuViecTuTiepNhan | HOPDONG_CREATE và NHANVIEN_CREATE |

### REST API

| Method | Endpoint | Quyền |
| --- | --- | --- |
| POST | `/api/hop-dong-lao-dong/expire` | HOPDONG_STATUS_UPDATE |

Endpoint này thay thế `HopDongExpiryWorker`. Gọi endpoint để chuyển các hợp đồng `ACTIVE` đã quá `NgayKetThuc` sang `EXP`.

Policy nhận claim `permission` tương ứng hoặc một trong các role hiện có Admin (0), Manager (2), HR (3).
Cả hai policy áp dụng cho API tạo từ tiếp nhận. Audit lấy JWT subject; duyệt lấy claim `maNhanVien`.
User name tối đa 20 ký tự do giới hạn cột audit nhân viên/phụ cấp.
Mutation trả `{ success, message, data }`; thất bại trả mã trong message, data null.
Query chi tiết không tồn tại trả GraphQL error code `HOPDONG_NOT_FOUND`.

```graphql
query DanhSach($input: DanhSachHopDongInput!) {
  danhSachHopDong(input: $input) {
    pageIndex pageSize totalRecords totalPages
    items { id maNhanVien tenNhanVien soHopDongLaoDong tenLoaiHopDong maBoPhan
      ngayKyHopDong ngayBatDau ngayKetThuc trangThaiHopDong tenTrangThaiHopDong }
  }
}
query ChiTiet($id: String!) {
  thongTinHopDong(id: $id) {
    id maNhanVien soHopDongLaoDong maBoPhan trangThaiHopDong
    phuCaps { maPhuCap tenPhuCap soTien tyLe mucTinh ghiChu isActive }
  }
}
query LichSu($maNhanVien: String!) {
  lichSuHopDongLaoDong(maNhanVien: $maNhanVien) {
    id maNhanVien tenNhanVien soHopDongLaoDong maLoaiHopDong tenLoaiHopDong
    ngayKyHopDong ngayBatDau ngayKetThuc trangThaiHopDong ngayDuyetHopDong nguoiKyDuyet
    maBoPhan tenBoPhan maChucVu tenChucVu
    luongCoBan luongThuViec luongPhuCap mucDongBHXH tongThuNhap
    phuCaps { maHopDong maPhuCap tenPhuCap soTien tyLe mucTinh ghiChu isActive }
  }
}
query SapHetHan {
  kiemTraThoiHanHopDong {
    totalRecords items { id maNhanVien ngayKetThuc soNgayConLai }
  }
}
mutation Tao($input: CreateHopDongInput!) {
  createHopDong(input: $input) {
    success message data { id maNhanVien soHopDongLaoDong maBoPhan trangThaiHopDong }
  }
}
mutation Sua($input: UpdateHopDongInput!) {
  suaHopDong(input: $input) {
    success message data { id trangThaiHopDong }
  }
}
mutation Chuyen($input: ChuyenTrangThaiHopDongInput!) {
  chuyenTrangThaiHopDong(input: $input) {
    success message data { id trangThaiHopDong }
  }
}
mutation TaoThuViec($input: CreateHopDongThuViecTuTiepNhanInput!) {
  createHopDongThuViecTuTiepNhan(input: $input) {
    success message data { maNhanVien maBoPhan maHopDong soHopDongLaoDong trangThaiHopDong }
  }
}
```

Danh sách lọc tuNgay/denNgay theo **ngày ký**, gồm cả hai đầu mút.
pageIndex từ 1; pageSize mặc định 20, vượt giới hạn bị từ chối.
sortField hỗ trợ ngayKyHopDong, ngayBatDau, ngayKetThuc, soHopDongLaoDong, maNhanVien.
sortDirection ASC/DESC; mặc định ngày ký DESC, dùng Id làm thứ tự phụ ổn định.
Danh sách không tải phụ cấp. Tổng số và trang được đọc bằng hai query nên có thể thay đổi nếu có ghi đồng thời.
Cảnh báo lấy hợp đồng trạng thái 4, ngày kết thúc từ hôm nay đến hôm nay + 30 theo ngày SQL Server.

Lịch sử trả hợp đồng của một nhân viên theo ngày ký giảm dần, dùng `id` giảm dần khi trùng ngày ký.
API lấy các trạng thái đã duyệt (3), đang hiệu lực (4), hết hạn (5) và thanh lý (6), kể cả dữ liệu cũ thiếu ngày duyệt.
Hợp đồng đã hủy (7) chỉ xuất hiện nếu có ngày duyệt. Mã nhân viên được cắt khoảng trắng và phải có từ 1 đến 6 ký tự, nếu sai trả `INVALID_INPUT`.
Mã hợp lệ nhưng không có hợp đồng phù hợp trả `[]`.
Các khoản lương, tổng thu nhập và mã bộ phận lấy từ từng hợp đồng đã lưu. `tenBoPhan` tra theo mã đó và có thể là `null` với hợp đồng cũ thiếu mã.
Lịch sử trả chi tiết phụ cấp gắn với từng hợp đồng, kể cả dòng ngừng áp dụng, và trả `phuCaps: []` khi hợp đồng không có phụ cấp. Tên phụ cấp ưu tiên `DanhMucPhuCap`, sau đó tra `MasterCode` cho mã cũ.
Các truy vấn danh sách và cảnh báo vẫn tải dữ liệu tóm tắt nên `phuCaps` và `tenBoPhan` có giá trị `null` ở các truy vấn đó.

## Quy tắc ghi

- Tạo thường chỉ nhận nhân viên có sẵn, đang hoạt động. Trạng thái ban đầu luôn `DRAFT`.
- Trạng thái: `DRAFT` → `PENDING` → `SIGNED` → `ACTIVE`.
- Chỉ sửa nội dung hợp đồng và phụ cấp khi trạng thái `DRAFT`.
- Chuyển sang `ACTIVE` yêu cầu đã đến ngày bắt đầu và chưa quá ngày kết thúc.
- Worker chuyển hợp đồng `ACTIVE` có ngày kết thúc đã qua sang `EXP`.
- `UNACTIVE` dành cho nghiệp vụ thanh lý hợp đồng; nghiệp vụ chấm dứt sẽ được triển khai sau.
- Không cho đi lùi hoặc bỏ bước trong flow `DRAFT → PENDING → SIGNED → ACTIVE`.
- Chuyển sang `SIGNED` ghi `NgayDuyetHopDong` và `NguoiKyDuyet` từ JWT.
- Tiền không âm, tối đa numeric(18,2), không tự làm tròn giá trị thừa số lẻ.
- Chi tiết phụ cấp không được trùng mã; IsActive=1 khi tạo.
- Validation số hợp đồng và trạng thái dùng UPDLOCK/HOLDLOCK trong transaction; unique index bảo vệ số hợp đồng ở database.
- Tạo thường ghi master/detail trong một transaction.
- Reception conversion locks the status-5 record and requires its reserved six-digit MaNhanVien.
  tạo nhân viên + công việc + hợp đồng + phụ cấp + cập nhật liên kết trước commit. Không đổi trạng thái 5.
  Reuse TiepNhanNhanSu.MaNhanVien. If it exists in NhanVien, return EMPLOYEE_ALREADY_CREATED. A missing/invalid source code returns TIEPNHAN_EMPLOYEE_CODE_REQUIRED.

## Thông tin nhân viên bổ sung và giới hạn mapping

NhanVien hiện có nhiều trường bắt buộc không tồn tại trong TiepNhanNhanSu.
API thử việc bổ sung `thongTinNhanVienBoSung` gồm:
DanToc, TonGiao, NoiSinh, DiaChiThuongTru, DiaChiLienHe (optional),
TrinhDoHocVan, TrinhDoChuyenMon, CCCD, NgayCap, NoiCap.
Ví dụ phần JSON bổ sung (mã danh mục chỉ minh họa, phải thay bằng dữ liệu thật):

```json
"thongTinNhanVienBoSung": {
  "danToc": "DT001", "tonGiao": "TG001", "noiSinh": "NS001",
  "diaChiThuongTru": "Địa chỉ nhân viên", "trinhDoHocVan": "HV001",
  "trinhDoChuyenMon": "CM001", "cccd": "012345678901",
  "ngayCap": "2020-01-01", "noiCap": "NC001"
}
```

Họ tên, giới tính, ngày sinh, email và điện thoại lấy từ tiếp nhận.
NgayTuyenDung lấy NgayBatDauLamViec, nếu trống dùng ngày bắt đầu hợp đồng.
Ngày sinh nguồn thiếu hoặc thông tin bắt buộc không hợp lệ trả EMPLOYEE_REQUIRED_FIELDS_MISSING.
Không tự điền giá trị giả cho thông tin nhân viên.

API thử việc yêu cầu thêm `maNhanVienQuanLy: String!` (tối đa 6 ký tự), ví dụ `"maNhanVienQuanLy": "000002"`.
Mã quản lý phải tồn tại trong NhanVien và khác mã nhân viên mới; không tự lấy người đăng nhập làm quản lý.
Sau khi tạo nhân viên, insert NhanVienCongViec trong cùng transaction:

| Cột | Nguồn |
| --- | --- |
| MaNhanVien | Reserved code from TiepNhanNhanSu |
| MaBoPhan | TiepNhanNhanSu.MaBoPhanDuKien |
| MaChucVu | TiepNhanNhanSu.MaChucVuDuKien |
| NgayBoNhiem | NgayBatDauLamViec; nếu trống dùng ngày bắt đầu hợp đồng |
| NgayKetThuc | NULL; thời hạn công việc độc lập thời hạn hợp đồng thử việc |
| MaNhanVienQuanLy | Input maNhanVienQuanLy |
| IsActive | 1 |
| CreatedAt / CreatedBy | GETDATE() / JWT subject |

Id do IDENTITY sinh; UpdatedAt/UpdatedBy để NULL khi tạo. Chức vụ **hợp đồng** vẫn lấy từ input.
Kiểm tra phòng ban/chức vụ tồn tại, quản lý hợp lệ và chưa có công việc active cho nhân viên.
Lỗi trả INVALID_MASTER_CODE, EMPLOYEE_MANAGER_INVALID, EMPLOYEE_JOB_ALREADY_EXISTS hoặc EMPLOYEE_JOB_CREATE_FAILED.
Lỗi tại bước công việc hoặc bất kỳ bước sau đó đều rollback toàn bộ luồng.

## Kiểm tra

```powershell
dotnet build --no-restore
dotnet run --project Tests/HopDongChecks/HopDongChecks.csproj
```

Bộ kiểm tra offline kiểm tra schema GraphQL, trạng thái sai, hồ sơ đã liên kết,
chia sẻ transaction, mapping công việc, quản lý bắt buộc, rollback khi công việc/phụ cấp thất bại,
commit sau liên kết, workflow và ngày không hợp lệ.
Chưa chạy SQL integration trên database thật. Trước triển khai cần kiểm tra schema danh mục,
chạy migration ở database test, xác nhận rollback thực tế và hai request đồng thời cùng tiepNhanId/số hợp đồng.


## API sinh s? h?p ??ng lao ??ng

Query c?n quy?n `HOPDONG_CREATE`:

```graphql
query {
  taoSoHopDongLaoDong(maLoaiHopDong: "07001", ngayKyHopDong: "2026-09-29")
}
```

```json
{
  "data": {
    "taoSoHopDongLaoDong": "HDTV - 001/2026"
  }
}
```

Mapping t?i `Constants/HopDongLaoDongConstants.cs`:

| MaLoaiHopDong | K? hi?u |
| --- | --- |
| 07001 | HDTV |
| 07002 | HDTH |
| 07003 | HDKTH |
| 07004 | HDCTV |

- ??nh d?ng ch?nh x?c: `{k? hi?u} - {001..999}/{n?m k? 4 ch? s?}`.
- N?m l?y t? `ngayKyHopDong`, kh?ng d?ng n?m hi?n t?i c?a m?y ch?.
- Tra b?ng `dbo.HopDongLaoDong`, l?c `MaLoaiHopDong` v? ph?n n?m trong `SoHopDongLaoDong`; l?y s? th? t? l?n nh?t + 1. Ch?a c? s? th? tr? `001`. M?i lo?i v? n?m c? d?y s? ri?ng, kh?ng d?ng COUNT v? kh?ng l?p kho?ng tr?ng.
- Ch? x?t s? ?? l?u ??ng ??nh d?ng tr?n; b? qua s? th? c?ng/sai ??nh d?ng. X?t m?i tr?ng th?i h?p ??ng.
- Lo?i kh?ng h? tr?: `HOPDONG_INVALID_CONTRACT_TYPE`; ng?y m?c ??nh kh?ng h?p l?: `HOPDONG_INVALID_DATE`; h?t 999 s?: `HOPDONG_NUMBER_EXHAUSTED` (GraphQL `errors[].extensions.code`).
- ??y l? s? ?? xu?t ?? ?i?n form, kh?ng ghi d? li?u v? kh?ng gi? ch?. Hai y?u c?u ??ng th?i c? th? nh?n c?ng s?. Khi g?i `createHopDong` ho?c `createHopDongThuViecTuTiepNhan`, g?i s? n?y v?o `soHopDongLaoDong`; n?u nh?n `HOPDONG_DUPLICATE`, l?y l?i s? r?i th? l?u l?i. Unique index `UX_HopDong_So` trong script tri?n khai hi?n c? ph?i ???c ?p d?ng.
- Kh?ng thay ??i m? ??nh danh `Id` c?a h?p ??ng.


## Contract ID generation

Both `createHopDong` and `createHopDongThuViecTuTiepNhan` call the C# method `GenerateContractIdAsync` before inserting.

- Format: signing year (`NgayKyHopDong.Year`) + 11-digit sequence, exactly 15 characters, e.g. `202600000000001`.
- All contract types share one sequence per signing year. A year without numeric IDs starts at 1.
- `HopDong_GenerateId.sql` reads the maximum numeric suffix with `UPDLOCK, HOLDLOCK` in the insert transaction. C# increments and formats it, then passes `@Id` to `HopDong_Insert.sql`.
- The insert SQL no longer generates IDs or uses a SQL sequence. Deployment no longer creates the old sequence; existing sequences can remain unused.
- Exhausting `99999999999` returns `HOPDONG_CODE_EXHAUSTED` and rolls back.
- Existing `HD...` IDs and their references remain unchanged and are excluded from the new numeric range.
- Keep the `UX_HopDong_Id` unique index. Concurrent SQL Server integration testing is still required before deployment.
- `SoHopDongLaoDong` (e.g. `HDTV - 001/2026`) remains a separate field with its existing rules.


## Batch allowance insert deployment

`InsertAllowancesAsync` uses parameterized `INSERT ... VALUES (...), (...)` in one SQL call on the contract connection and transaction. No TVP or table-type deployment is required; `HopDong_DeployAllowanceType.sql` is a legacy script.

The in-memory loop only builds parameters and SQL placeholders, with no per-row database call. Empty lists skip the call. Batches are limited to 419 allowances (five parameters per row plus two shared parameters, within SQL Server's 2100-parameter limit). Oversized batches, invalid master codes, SQL failures, or unexpected row counts cause the contract operation to roll back. Nullable values are preserved, and notes use `nvarchar(max)`.


## Danh sách theo nhân viên — 28/11/2026

Màn hình hợp đồng mặc định theo nhân viên, có thể đổi sang tất cả hợp đồng. Các API ghi, luồng duyệt/ký/kích hoạt, chi tiết và API lịch sử cũ giữ nguyên. Không thêm bảng nghiệp vụ hay migration database.

### API đọc bổ sung

- `danhSachNhanVienHopDong(input: DanhSachHopDongInput!)`: page gồm `pageIndex`, `pageSize`, `totalRecords`, `totalPages`, `items: [NhanVienHopDongDto!]`. Mỗi nhân viên một dòng, số lượng tính trên toàn bộ hợp đồng của nhân viên.
- `hopDongTheoNhanVien(maNhanVien: String!, pageIndex: Int = 1, pageSize: Int = 10)`: danh sách tóm tắt hợp đồng có phân trang cho một nhân viên. Chỉ gọi khi mở rộng; chi tiết/phụ cấp chỉ tải qua `thongTinHopDong` khi nhấn Xem.
- `thongKeHopDong`: `tongNhanVien`, `tongHopDong`, `dangHieuLuc`, `sapHetHan`, `ngayThongKe`. Thống kê toàn hệ thống, độc lập với bộ lọc; `sapHetHan` là hợp đồng đang hiệu lực có ngày kết thúc trong hôm nay đến 30 ngày tới, tính cả hai đầu.

Tất cả API mới có policy `HOPDONG_VIEW`. Input danh sách thêm `ngayBatDauTu/Den`, `ngayKetThucTu/Den`; `tuNgay/denNgay` tiếp tục lọc ngày ký. Từ khóa tìm mã nhân viên, họ tên, số hợp đồng. Các bộ lọc kết hợp trên cùng một hợp đồng. Khi lọc theo nhân viên, chọn các nhân viên có ít nhất một hợp đồng phù hợp; số lượng, hợp đồng hiện tại và lịch sử vẫn xét tất cả hợp đồng. Lọc ngày kết thúc loại hợp đồng không thời hạn vì không có ngày kết thúc để so sánh.

### Hợp đồng hiện tại và cảnh báo

Hợp đồng hiện tại phải có trạng thái `ACTIVE`, ngày bắt đầu <= ngày hôm nay của SQL Server và ngày kết thúc null hoặc >= hôm nay. Nếu nhiều hợp đồng thỏa điều kiện, ưu tiên ngày bắt đầu mới nhất, tiếp đến ngày ký, cuối cùng Id; trả `soHopDongHieuLuc` và `coNhieuHopDongHieuLuc` để HR kiểm tra. Không tự thay đổi trạng thái bất kỳ hợp đồng nào. Nếu không có hợp đồng hiệu lực, hợp đồng hiện tại và ngày tương ứng trả null; không lấy nháp/chờ ký/tương lai làm hợp đồng hiện tại.

Bộ phận/chức vụ ưu tiên phân công nhân viên có `IsActive=1` và ngày bổ nhiệm/kết thúc bao gồm hôm nay. Nếu chưa có, dùng tổ chức trên hợp đồng hiện tại rồi đến hợp đồng gần nhất. Tên nhân viên ưu tiên bảng NhanVien; nguồn TiepNhanNhanSu chỉ lấy một hồ sơ gần nhất khi chưa có nhân viên, tránh nhân đôi hợp đồng.

### Phân trang và kiểm thử

Backend materialize tập đọc trong bảng tạm của một batch, tính count và page từ cùng tập. Group/count/sort/OFFSET/FETCH thực hiện tại SQL Server; frontend không tải toàn bộ hợp đồng để group. Lịch sử có page riêng, cache khi thu gọn/mở lại, bỏ cache sau đổi bộ lọc/trang/refresh hoặc cập nhật hợp đồng. Kết quả request cũ không ghi đè chế độ/bộ lọc mới.

Kiểm thử: `Tests/ContractWorkspaceChecks` kiểm tra service/repository/schema; đối số `--sql` chạy các truy vấn thực trên SQL Server với bảng tạm fixture, không ghi bảng nghiệp vụ. Có thể truyền đường dẫn output SDL làm đối số đầu tiên để xuất `frontend/docs/contract-workspace-schema.graphql`. Kiểm thử frontend tại `useContractWorkspace.test.ts`, `contract-workspace.test.ts` và `contract.service.test.ts`.

Triển khai backend và frontend cùng phiên bản vì frontend sử dụng các trường GraphQL mới. Schema snapshot chỉ gồm các query hợp đồng cần cho kiểm thử, không đại diện toàn bộ API.


### Kiểm chứng kết nối dữ liệu hiện tại cho hai API

Chạy `Tests/ContractWorkspaceChecks -- --live` để dùng cùng `DbHelper` và cấu hình Development hiện tại, kiểm tra metadata của HopDongLaoDong/NhanVien, đối chiếu thống kê và đếm từng nhân viên trực tiếp với bảng nguồn. Chế độ này chỉ đọc dữ liệu thật; không insert/update/delete. Query mẫu có tại `Docs/HopDongWorkspace.operations.graphql`.

Hai query có tên công khai cố định `thongKeHopDong` và `danhSachNhanVienHopDong`, đều yêu cầu policy `HOPDONG_VIEW`. `thongKeHopDong` đọc tổng hợp từ HopDongLaoDong; `danhSachNhanVienHopDong` JOIN NhanVien theo MaNhanVien và group/count tại SQL Server, trả mỗi nhân viên một dòng. Các danh mục và phân công được dùng để lấy tên bộ phận/chức vụ.

Khi endpoint đang chạy không có hai field này nhưng schema từ source mới có, phải khởi động lại/rebuild tiến trình API hiện tại. Thay đổi source không tự thay schema của tiến trình đã khởi động trước đó.


## Dashboard hợp đồng

Màn hình có hai tab cấp module: Dashboard (mặc định) và Hợp đồng lao động. Tab quản lý giữ hai chế độ theo nhân viên/tất cả hợp đồng, hai bảng nhân viên-hợp đồng và sidebar bộ phận.

`thongKeHopDong` giữ bốn KPI cũ và bổ sung `choKy`, `nhanVienNhieuHopDongHieuLuc`, `theoLoaiHopDong`, `theoBoPhan`. Mỗi phần tử phân nhóm có `ma`, `ten`, `soLuong`, `dangHieuLuc`, `choKy`. Các phân nhóm xét toàn bộ lịch sử hợp đồng; bộ phận là bộ phận ghi trên hợp đồng. Dữ liệu thiếu bộ phận vẫn được tính trong nhóm `__NONE` (Chưa phân bộ phận). Thống kê tổng và hai phân nhóm được lấy từ cùng tập dữ liệu tạm trong một batch đọc, tránh nhân đôi do join danh mục và giúp tổng phân nhóm khớp KPI.

Input `DanhSachHopDongInput` thêm `chiSapHetHan: Boolean! = false`. Khi true, chỉ lấy hợp đồng ACTIVE có ngày bắt đầu <= hôm nay và ngày kết thúc từ hôm nay đến 30 ngày tới, tính cả hai đầu. Các client không gửi field mới vẫn hoạt động như trước. Dashboard sử dụng `danhSachHopDong` với filter này và sort ngayKetThuc ASC cho danh sách sắp hết hạn; dùng trangThaiHopDong=PENDING và sort ngayKyHopDong ASC cho danh sách chờ ký. Mỗi danh sách có phân trang backend riêng, mặc định 5 dòng; không tải toàn bộ lịch sử về để thống kê.

Biểu đồ loại hợp đồng dùng donut, bộ phận dùng thanh ngang. Bấm nhãn loại/bộ phận mở tab Hợp đồng lao động với bộ lọc tương ứng. Nhóm chưa xác định vẫn hiển thị số lượng nhưng không có hành động lọc bằng mã giả. Nút Xem tất cả ở hai danh sách mở bộ lọc sắp hết hạn/chờ ký; nút Xem từng hợp đồng dùng ContractInspector hiện có. Cảnh báo nhiều hợp đồng cùng hiệu lực là cảnh báo đọc; không tự thay đổi trạng thái.

Thay đổi này cần rebuild/khởi động lại backend để schema GraphQL nạp các trường Dashboard và input mới; không có migration hay thay đổi bảng nghiệp vụ.
