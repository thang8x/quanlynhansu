# Backend Xếp ca

## Quy tắc đã chốt

- `CaLamViec.LoaiHinhLamViec`: chuỗi `"1"` = hành chính, `"C"` = xoay ca. Không phân loại nhân viên theo trường này vì schema nhân viên không có trường tương ứng; theo xác nhận của người dùng, hiện chỉ validate loại ca.
- `PhanCongCa.TrangThai`: `1` nháp, `2` đã phân công, `3` đã xác nhận, `4` đã khóa, `5` hủy. Create tạo trạng thái `2`. Confirm cho trạng thái `1/2`; Lock chỉ khóa trạng thái `3`. Update/cancel chỉ cho `1/2`; cancel giữ bản ghi/audit.
- Mẫu lịch: `2` = Thứ 2, ..., `8` = Chủ nhật, không phụ thuộc `DATEFIRST`.
- Khoảng ngày luôn là `[tuNgay, denNgay)`, kể cả bulk/apply/lock. Tuần = 7 ngày; tháng = đầu tháng đến đầu tháng kế tiếp.
- Thời gian lịch đọc từ snapshot của `PhanCongCa`. Sửa master ca không làm đổi lịch cũ. Đổi ca trao đổi snapshot của hai lịch hiện hữu; không dùng giờ master thay thế snapshot.
- Đổi ca hiện là trao đổi giữa hai nhân viên đã có lịch cùng ngày: `maCaMoi` phải bằng ca hiện tại của người đổi; ca cũ/mới phải khác nhau. Request lấy người yêu cầu từ JWT. Chỉ lịch `2/3` có thể đổi; lịch khóa không thể đổi.

## Schema và triển khai

Đã đối chiếu metadata SQL Server hiện được cấu hình. Schema thực tế khác script tham khảo: `MaCa char(5)`, `TenMau nvarchar(100)`, `NguonPhanCong char(1)`, ID phân công/đổi ca không identity, template ID identity. Code dùng schema thực tế và không thêm Foreign Key hay sửa các bảng nhân viên/hợp đồng/chấm công.

Trước khi dùng mutation tạo lịch hoặc tạo đổi ca, triển khai `Sql/XepCa/XepCa_Deploy.sql` lên đúng database. Script tạo hai sequence từ ID lớn nhất hiện có, unique index lịch có lọc `TrangThai <> '5'` để cho phép phân công lại sau hủy, và unique index mẫu theo mã/thứ. Script không tạo partition. Chỉ dùng script cho schema non-identity đã kiểm tra; schema identity trong bản tham khảo cần adapter khác. Chưa chạy script này trên database HRMS thật. Tất cả writer tạo ID phải dùng hai sequence này.

Cấu hình `XepCa:ActiveEmployeeStatus` bằng mã trạng thái nhân viên đang làm việc của hệ thống. Nếu chưa có, dùng lại `HopDong:ActiveEmployeeStatus`; nếu cả hai thiếu, API liên quan trả `XEPCA_CONFIGURATION_REQUIRED`. Không đoán mã active. Ví dụ nếu mã active của hệ thống là `1`:

```json
{ "XepCa": { "ActiveEmployeeStatus": "1" } }
```

Module phép chưa có trong source/schema đã kiểm tra, nên hiện chưa kiểm tra nghỉ phép. Khi bổ sung module phép, tích hợp validation ở cả assignment và swap approval trong transaction.

## API

Schema đầy đủ của riêng module và root: `Docs/XepCa.graphql`. Các trường ngày dùng `DateTime` theo query Xếp ca đang có; frontend truyền ISO date-time và khai báo biến `DateTime`, backend chuẩn hóa `.Date`. `loaiHinhLamViec` dùng `String` để nhận `C`.

| Query | Ghi chú |
|---|---|
| `caLamViec` | Lọc mã ca, bộ phận, loại ca `1/C`, active mặc định true; bộ phận thường trả ca đúng bộ phận, ca dùng chung `NULL` và ca `-1`; truyền `maBoPhan: "-1"` chỉ lấy nhóm nghỉ phép |
| `nhanVienXepCa` | Chỉ nhân viên active, JOIN công việc active/bộ phận/chức vụ; `isActive:false` trả rỗng |
| `phanCongCa` | Khoảng ngày, bộ phận, nhân viên, trạng thái |
| `phanCongCaTheoTuan` | Một query toàn tuần |
| `phanCongCaTheoThang` | Một query toàn tháng |
| `lichLamViecMau` | Một dòng/thứ; lọc mã/bộ phận/active, gồm mẫu dùng chung |
| `yeuCauDoiCa` | Khoảng ngày và trạng thái |

`nhanVienXepCa.loaiHinhLamViec` là filter ca khả dụng của bộ phận (EXISTS ca active cùng bộ phận hoặc ca dùng chung), không phải phân loại nhân viên. DTO nhân viên không trả một loại hình giả định.

| Mutation | Kết quả `data` |
|---|---|
| `createPhanCongCa`, `updatePhanCongCa` | DTO lịch |
| `deletePhanCongCa`, `confirmPhanCongCa` | Boolean, lỗi trả null |
| `lockPhanCongCa` | Số lịch đã khóa |
| `createPhanCongHangLoat`, `applyLichLamViecMau` | `tongSo`, `thanhCong`, `thatBai`, `loi[]` theo nhân viên/ngày |
| `createLichHanhChinh(thang, nam)` | Tạo lịch tháng cho nhân viên có công việc thuộc bộ phận có ca active `LoaiHinhLamViec="1"`; ngày nằm trong `NgayLe.TuNgay..DenNgay` được lưu `toanCa=true`, `maLoaiNghiPhep="PH000"` |
| `createLichLamViecMau`, `updateLichLamViecMau` | Danh sách dòng mẫu; input gồm `ngayTrongTuan[] { thuTrongTuan, maCa }` |
| `deleteLichLamViecMau` | Boolean; ngừng sử dụng toàn mẫu, giữ audit |
| `createYeuCauDoiCa`, `rejectYeuCauDoiCa`, `cancelYeuCauDoiCa` | Boolean; refresh query sau create để lấy ID |
| `approveYeuCauDoiCa` | DTO yêu cầu đã duyệt |
| `createCaLamViec`, `updateCaLamViec` | DTO ca; khóa `maCa` không đổi khi update |
| `deleteCaLamViec` | Boolean; xóa mềm bằng `IsActive = false`, giữ lịch sử và audit |

`caLamViec(maBoPhan: "01")` trả các ca thuộc `01`, ca dùng chung có `MaBoPhan = NULL`, và ca nghỉ phép thuộc `-1`. Query với `maBoPhan: "-1"` chỉ trả ca nghỉ phép; thêm `maCa` để đọc theo khóa. `maBoPhan` trên các query/mutation là filter hoặc dữ liệu input, không tự suy ra theo role trong phase 1.

Các mutation theo ID nhận thêm `ngayLamViec` để xác định đúng bản ghi và tận dụng partition. Update không chuyển ngày/nhân viên: gửi ID + ngày + nhân viên của lịch hiện tại; đổi ca/ghi chú được validate lại và snapshot mới.

`createPhanCongCa` và `updatePhanCongCa` nhận `gioBatDau` và `gioKetThuc` từ frontend cho mọi mã ca. `updatePhanCongCa` nhận thêm `toanCa` (Boolean) và `maLoaiNghiPhep` (mã tối đa 5 ký tự), lưu hai giá trị này vào bản ghi phân công và trả chúng trong DTO lịch. `createPhanCongHangLoat` nhận `danhSachPhanCong[]`, mỗi phần tử là một dòng lịch độc lập gồm ngày, nhân viên, ca, bộ phận/chức vụ, `thoiGianBatDau`/`thoiGianKetThuc` (ngày và giờ), trạng thái, nguồn và ghi chú. Vì vậy từng dòng có thể dùng mã ca và giờ khác nhau, phù hợp lịch xoay ca. SQL lưu snapshot theo từng object; ca qua ngày cần có phần ngày của `thoiGianKetThuc` là ngày hôm sau. Query lịch và kết quả tạo/cập nhật trả về hai timestamp này thay cho bốn trường ngày/giờ cũ. `applyLichLamViecMau` không nhận giờ và tiếp tục lấy giờ từ ca master.

`createLichHanhChinh` tạo lịch các ngày thứ Hai đến thứ Sáu trong tháng, chọn ca có KyHieuCa=D đang hoạt động, giữ MaCa thực tế như 01DAI (LoaiHinhLamViec=1), dùng giờ từ CaLamViec và QuaNgay. Ưu tiên ca ký hiệu D của bộ phận rồi mã ca nhỏ nhất. Ca đã có lịch trong ngày không bị ghi đè và được trả trong loi[]. Xem Docs/LichHanhChinh.md.

```graphql
mutation TaoLichHanhChinh {
  createLichHanhChinh(thang: 10, nam: 2026) {
    isResults message
    data { tongSo thanhCong thatBai loi { maNhanVien ngayLamViec message } }
  }
}
```

Bulk/apply thực hiện set-based SQL trong một transaction, không insert từng dòng từ C#. `createPhanCongHangLoat` gửi nguyên mảng object qua một JSON parameter và insert các dòng hợp lệ bằng một câu `INSERT ... SELECT`; giới hạn 10.000 dòng mỗi request. Lỗi validation từng dòng được báo chi tiết; các dòng hợp lệ được commit cùng transaction. Exception/constraint failure làm rollback toàn batch. Ngày mẫu thiếu ca được báo lỗi từng ngày, không tự gán OFF. Input range-based cũ (`danhSachMaNhanVien`, `tuNgay`/`denNgay`, một `maCa`) vẫn được hỗ trợ tương thích.

## Quyền và audit

Phase 1 yêu cầu JWT đăng nhập cho các query/mutation Xếp ca để xác định audit user, người yêu cầu đổi ca và người duyệt. Chưa áp dụng permission claims, role policy, giới hạn HOD theo bộ phận hoặc lọc Staff theo nhân viên; các policy `XEPCA_*` đã được bỏ. Không áp dụng nội dung này cho policy của module khác.

JWT `sub`/NameIdentifier cung cấp audit user; `maNhanVien` cung cấp requester/approver. Không nhận audit/approver/requester từ input. Reject/approve chỉ xử lý yêu cầu chờ duyệt; cancel chỉ do người yêu cầu. Lỗi exception trả `INTERNAL_ERROR`, chi tiết chỉ ghi logger.

## Ví dụ frontend

```graphql
query LichTuan($ngay: DateTime!, $boPhan: String) {
  phanCongCaTheoTuan(ngayBatDauTuan: $ngay, maBoPhan: $boPhan) {
    isResults message
    data { id ngayLamViec maNhanVien maCa thoiGianBatDau thoiGianKetThuc trangThai }
  }
}
```

```graphql
mutation TaoLich($input: PhanCongCaInput!) {
  createPhanCongCa(input: $input) {
    isResults message data { id ngayLamViec maNhanVien maCa trangThai }
  }
}
```

```json
{ "input": { "maNhanVien": "000001", "ngayLamViec": "2026-10-03T00:00:00Z", "maCa": "LT3" } }
```

Ví dụ gửi giờ ca từ frontend qua đêm:

```json
{ "input": { "maNhanVien": "000001", "ngayLamViec": "2026-10-03T00:00:00Z", "maCa": "LT3", "gioBatDau": "PT22H", "gioKetThuc": "PT6H" } }
```

Bulk gửi trực tiếp từng dòng, không cần truyền các trường range legacy:

```json
{
  "input": {
    "danhSachPhanCong": [
      { "ngayLamViec": "2026-10-03T00:00:00Z", "maNhanVien": "000001", "maCa": "LT1", "maBoPhan": "01", "maChucVu": "CV01", "thoiGianBatDau": "2026-10-03T06:00:00Z", "thoiGianKetThuc": "2026-10-03T14:00:00Z", "trangThai": "2", "nguonPhanCong": "1" },
      { "ngayLamViec": "2026-10-03T00:00:00Z", "maNhanVien": "000002", "maCa": "LT3", "maBoPhan": "01", "maChucVu": "CV01", "thoiGianBatDau": "2026-10-03T22:00:00Z", "thoiGianKetThuc": "2026-10-04T06:00:00Z", "trangThai": "2", "nguonPhanCong": "2" }
    ]
  }
}
```

## Kiểm tra

```powershell
dotnet build HrmsApi.csproj
dotnet run --project Tests/XepCaChecks -p:UseAppHost=false
dotnet run --project Tests/XepCaChecks -p:UseAppHost=false -- --sql-integration
```

Offline checks gồm validation, JWT audit, xác thực GraphQL, transaction orchestration, số lần gọi bulk và schema. Integration checks chạy SQL thật trên bảng tạm của phiên và sequence riêng trong tempdb (dọn trong finally), không chỉnh bảng/dữ liệu HRMS thật. Integration cần quyền tạo/xóa sequence trong tempdb; deployment trên schema partition thực tế vẫn cần được kiểm tra tại môi trường triển khai.


## T?o l?ch xoay ca khi ?? c? ph?n c?ng

`createLichXoayCa` ch? t? ??ng x?p cho nh?n vi?n ch?a c? b?t k? ph?n c?ng ch?a h?y n?o trong tu?n th? Hai ??n Ch? Nh?t (bao g?m l?ch ? b? ph?n kh?c v? ng?y ngh? DO000). Ch? c?n c? m?t ng?y ?? ph?n c?ng, nh?n vi?n ???c b? qua cho to?n tu?n; kh?ng t? ?i?n nh?ng ng?y c?n tr?ng c?a nh?n vi?n ??. L?ch c? s?n ???c gi? nguy?n, kh?ng x?a ho?c ghi ??. L?ch ngo?i tu?n ch? ???c d?ng ?? ki?m tra xung ??t th?i gian.

??nh bi?n ???c tr? s? nh?n vi?n th?c t? ?? c? l?ch l?m vi?c c?ng ng?y/ca/b? ph?n tr??c khi x?p th?m. C?c tr??ng s? l??ng ph?n c?ng v? danh s?ch nh?n vi?n trong k?t qu? ch? ph?n ?nh nh?m ???c x?p t? ??ng l?n n?y. N?u t?t c? nh?n vi?n ?? c? l?ch, tr? k?t qu? kh?ng t?o th?m ph?n c?ng. Gi? nguy?n schema mutation v? c?c tr??ng k?t qu? hi?n c?.


## X?p ca c? nh?n ? createPhanCongCa

Mutation nh?n m?t `input` object v? tr? m?t `PhanCongCaDto`. Gi? c?c tham s? `maNhanVien`, `ngayLamViec`, `maCa`, `gioBatDau`, `gioKetThuc`, `ghiChu`; b? sung `maBoPhan`, `maChucVu` (n?u b? tr?ng, l?y t? c?ng vi?c active duy nh?t c?a nh?n vi?n). M? b? ph?n ph?i kh?p c?ng vi?c hi?n t?i. INSERT tr?c ti?p m?t d?ng, kh?ng chuy?n th?nh danh s?ch/batch. Update v? bulk gi? logic ri?ng hi?n c?.

Gi? tr? l?u: `isLocked=true`, `heSoCa=1`, `toanCa=true`, `gioCongChuan=8`, `nguonPhanCong="M"`. `trangThai="1"` m?c ??nh; khi s? nh?n vi?n th?c t? ?? c? l?ch c?ng b? ph?n/ng?y/ca ??t ho?c v??t `NhuCauDinhBien.SoLuongToiDa`, v?n t?o v?i `trangThai="2"` (B? SUNG CA). C?u h?nh theo ng?y ???c ?u ti?n h?n c?u h?nh th?, d?ng c?ng quy ??c xoay ca (Ch? Nh?t=0, th? Hai=1). Thi?u ??nh bi?n v?n l?u tr?ng th?i `1`; c?u h?nh tr?ng ho?c kh?ng h?p l? b? t? ch?i.

Tu?n t?nh th? Hai ??n Ch? Nh?t, theo `ngayLamViec`. T? ch?i n?u nh?n vi?n ?? ?? 6 ng?y c?ng trong tu?n (`XEPCA_ROTATION_WEEK_LIMIT`), t?nh ng?y distinct tr?n l?ch ch?a h?y, ca kh?c DO000 v? c? th?i gian k?t th?c sau b?t ??u; ??m theo `MaNhanVien` l? ng??i th?c t? l?m ca, c?ng quy t?c xoay ca (`MaNhanVienThaThe` ch? l? metadata). Ki?m tra c? c?c b? ph?n. Ki?m tra v? INSERT n?m trong c?ng transaction, gi? ki?m tra nh?n vi?n/ca active, tr?ng ng?y v? ch?ng gi?. Ca qua ??m suy ra t? gi? k?t th?c nh? h?n gi? b?t ??u.

```graphql
mutation XepCaCaNhan {
  createPhanCongCa(input: {
    maNhanVien: "000001"
    ngayLamViec: "2026-10-19T00:00:00"
    maCa: "LT1"
    gioBatDau: "PT6H"
    gioKetThuc: "PT14H"
    maBoPhan: "01"
    maChucVu: "CV01"
    ghiChu: "Ph?n c?ng c? nh?n"
  }) {
    isResults
    message
    data {
      id maNhanVien ngayLamViec maCa maBoPhan maChucVu
      isLocked heSoCa toanCa gioCongChuan trangThai nguonPhanCong
    }
  }
}
```


## Th?i ?i?m ???c t?o l?ch xoay ca

`createLichXoayCa` ch? cho t?o tu?n t??ng lai. `tuNgay` ph?i l? th? Hai v? `denNgay` l? Ch? Nh?t c?ng tu?n (hai m?c bao g?m c? ng?y ??u v? cu?i). Ng?y hi?n t?i t?nh theo UTC+7:

- N?u `tuNgay <= h?m nay <= denNgay`: t? ch?i v?i `XEPCA_ROTATION_CURRENT_WEEK`, k? c? th? Hai ??u tu?n.
- N?u `denNgay < h?m nay`: t? ch?i v?i `XEPCA_ROTATION_PAST_WEEK`.
- N?u `h?m nay < tuNgay`: cho ph?p ti?p t?c c?c ki?m tra v? t?o l?ch.

Ki?m tra tr??c khi ??c/ghi database. V? d? ng?y 15/10/2026: tu?n 12?18/10 b? ch?n v? l? tu?n hi?n t?i, tu?n 05?11/10 b? ch?n v? ?? qua, tu?n 19?25/10 ???c ph?p ti?p t?c t?o l?ch.


## DateOnly ? createLichXoayCa

`LichXoayCaInput.tuNgay`, `denNgay` and the matching result fields use `DateOnly` / GraphQL `LocalDate!`. Send ISO calendar dates (`yyyy-MM-dd`) without a time or timezone. Shift start/end timestamps remain `DateTime`. Week boundaries are converted to local midnight only for SQL parameters and shift timestamp calculations. Current/past-week validation still uses UTC+7.

```graphql
mutation CreateLichXoayCa($tuNgay: LocalDate!, $denNgay: LocalDate!) {
  createLichXoayCa(input: { maBoPhan: "01", tuNgay: $tuNgay, denNgay: $denNgay }) {
    isResults
    message
    data { maBoPhan tuNgay denNgay soPhanCong soCaLamViec soNgayDO000 duDinhBien tatCaNhanVienDuSauNgay canhBao }
  }
}
```

Variables: `{ "tuNgay": "2026-10-19", "denNgay": "2026-10-25" }`.


