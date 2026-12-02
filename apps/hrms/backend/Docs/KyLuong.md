# API kỳ lương

Gửi qua `POST /graphql`, header `Authorization: Bearer <token>`. Các role Admin, Owner, Manager và HR Staff được quản lý kỳ lương. Giao diện áp dụng quyền `payroll.edit` và `payroll.approve` hiện có.

[Schema GraphQL](KyLuong.schema.graphql) và [các operation để copy vào frontend](KyLuong.operations.graphql).

## Tạo và cập nhật thiết lập

Tra cứu `thongTinKyLuong(nam, thang)` trước khi mở form. `isResults = true` và `data = null` là chế độ tạo mới. Khi có `data`, giao diện dùng `updateKyLuong` với ID đã nhận. Nếu query báo lỗi, hiển thị thông báo và khóa nút lưu đến khi tải lại thành công.

Form tự tra kỳ công theo tháng/năm kỳ lương, mặc định là tháng hiện tại của hệ thống. Khi lưu kỳ mới mà chưa có kỳ công, giao diện gọi `createKyChamCong` với ngày đầu và cuối tháng rồi dùng ID trả về để tạo kỳ lương. Kỳ lương đã lưu dùng lại liên kết kỳ công hiện có. Khi hai người cùng tạo kỳ công, lỗi trùng kỳ được xử lý bằng cách đọc lại kỳ vừa tạo.

Variables tra cứu tháng:

```json
{ "nam": 2026, "thang": 11 }
```

Variables tạo:

```json
{ "input": { "nam": 2026, "thang": 11, "kyChamCongId": 42, "tienTe": "VND" } }
```

Variables cập nhật:

```json
{ "id": 7, "input": { "nam": 2026, "thang": 11, "kyChamCongId": 42, "tienTe": "VND" } }
```

Backend chỉ cho sửa thiết lập ở `TAO_MOI`. Kỳ công phải tồn tại. Ràng buộc duy nhất của database ngăn trùng tháng lương hoặc sử dụng lại kỳ công. Mã tiền tệ gồm ba chữ cái, được chuyển thành chữ hoa.

## Chuyển trạng thái

Thứ tự áp dụng là `TAO_MOI → RUNNING → LOCK → ACCEPT → COMPLETE`. API từ chối bỏ bước và quay lại trạng thái trước. Gửi lại trạng thái hiện tại trả lại bản ghi và giữ các ngày nghiệp vụ.

Frontend dùng `updateTrangThaiKyLuong` để bắt đầu, chốt, duyệt và ghi nhận chuyển lương. Các mutation `chotLuong`, `duyetLuong`, `chuyenLuong` dùng cùng quy tắc.

```json
{ "id": 7, "tinhTrang": "LOCK" }
```

Khi vào `RUNNING`, tăng `LanTinhLuongThu` và cập nhật `NgayTinhLuongGanNhat`. Vào `LOCK` ghi ngày chốt và người chốt từ tài khoản. Vào `ACCEPT` ghi ngày duyệt. Vào `COMPLETE` ghi thời điểm chuyển lương. Người chốt tối đa 20 ký tự theo schema. Các ngày dùng giờ nghiệp vụ của hệ thống.

`NgayTinhLuongGanNhat` bắt buộc theo DDL, nên lúc tạo mới khởi tạo bằng thời điểm tạo với `LanTinhLuongThu = 0`. Giao diện có thể dùng số lần bằng 0 để nhận biết chưa bắt đầu tính lương.

Thao tác bắt đầu và chuyển lương trong module này ghi trạng thái của kỳ. Phần kết quả tính lương hiện có vẫn là dữ liệu mẫu, và thao tác chuyển lương ghi nhận hoàn tất kỳ.
