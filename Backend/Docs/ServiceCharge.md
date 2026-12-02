# API cấu hình Service Charge

Gửi mutation tới `POST /graphql`, kèm `Authorization: Bearer <token>`.
Quyền sử dụng: Admin (0), Owner (1), Manager (2), HR staff (3).

- [Schema GraphQL](ServiceCharge.schema.graphql): xuất từ schema thực thi của module.
- [Các mutation để copy vào frontend](ServiceCharge.operations.graphql).

## Quy tắc xử lý

- `thongTinKyServiceCharge(nam, thang)`: đọc master theo tháng/năm. Không truyền cả hai
  dùng tháng hiện tại theo múi giờ nghiệp vụ Việt Nam. `data: null` là tháng chưa thiết lập;
  nếu có nhiều master cùng tháng thì trả lỗi để kiểm tra dữ liệu.
- `phanBoServiceCharge(serviceChargeId, kyChamCongId, trangThaiSCDuocTinh)`:
  gọi `dbo.usp_TinhServiceChargeStaff` và giữ nguyên `data.result`, `data.msg` của procedure.
  `Result = 1` là thành công; các mã khác có `isResults: false` nhưng vẫn trả cả hai output.
  `message` cũng chứa `@Msg`. Không bọc transaction vì procedure tự quản lý transaction.
  **Theo xác nhận nghiệp vụ, tham số procedure đang tên `@KyChamCongId` thực tế nhận
  `ServiceChargeMaster.KyLuong`**, không tra `KyLuong.KyChamCongId`.
  Backend kiểm tra Id/trạng thái/kỳ lương khớp master trước khi chạy.
  `@NguoiThucHien` lấy từ tài khoản đăng nhập, không nhận từ client.
- `danhSachServiceChargeNhanVien(serviceChargeId, page, pageSize)`: đọc từ
  `VwPhanBoServiceChargeNhanVien`, phân trang từ 1, mặc định 20, tối đa 100 dòng/trang.
  `tongTienSC` là tổng trên toàn kỳ của view, `items` là trang hiện tại.
- `thongTinServiceCharge(kyLuong)`: đọc cấu hình theo Id kỳ lương. Kết quả thành công với
  `data: null` nghĩa là chưa thiết lập. Nếu có nhiều bản ghi cho cùng kỳ, trả lỗi để kiểm tra
  dữ liệu, tránh cập nhật nhầm cấu hình.
- `createServiceCharge`: tạo cấu hình ở trạng thái `TEMPORATE`.
- `updateServiceCharge`: thay thế thông tin cấu hình khi ở `TEMPORATE` hoặc `FIXING`.
- `updateTrangThaiServiceCharge`: chuyển lần lượt `TEMPORATE → FIXING → COMPLETE`.
  Gửi lại trạng thái hiện tại sẽ trả về bản ghi hiện tại, giữ nguyên audit.
- `COMPLETE` khóa chỉnh sửa nội dung. Đây là quy tắc mặc định triển khai cho cấu hình đã hoàn tất.
- `input.kyLuong` là Id của bản ghi `KyLuong`. Backend kiểm tra kỳ lương tồn tại và lấy
  `Thang`, `Nam` từ kỳ lương đó. Khi còn được sửa, có thể đổi kỳ lương liên kết bằng input này.
- Hai trường quỹ cho phép `null`, số âm và tối đa 2 chữ số thập phân, trong khoảng
  `-9999999999.99` đến `9999999999.99`, khớp `numeric(12,2)`.
  Input sửa là thông tin thay thế đầy đủ: bỏ qua trường quỹ hoặc truyền `null` sẽ xóa giá trị trường đó.
- `CreatedBy`, `UpdatedBy` lấy từ tài khoản đăng nhập, giới hạn 20 ký tự theo schema;
  thời gian lấy tại server theo múi giờ nghiệp vụ Việt Nam. Cập nhật giữ nguyên thông tin tạo.
- Các thao tác ghi chạy trong giao dịch, khóa bản ghi để kiểm tra trạng thái và tránh ghi đè đồng thời.
- Schema được cung cấp chỉ có khóa chính `Id`; API không bổ sung quy tắc duy nhất theo kỳ lương.

Lỗi nghiệp vụ trả về `isResults: false`, `message` và `data: null`.
Frontend kiểm tra `errors` của GraphQL cho lỗi xác thực/đầu vào GraphQL,
sau đó kiểm tra `isResults` trước khi sử dụng `data`.

## Variables mẫu

Tải kỳ hiện tại (`ThongTinKyServiceCharge`): `{}` hoặc truyền rõ:

```json
{ "nam": 2026, "thang": 11 }
```

Phân bổ (`PhanBoServiceCharge`), ví dụ master có `id = 21`, `kyLuong = 42`, `trangThai = FIXING`:

```json
{ "serviceChargeId": 21, "kyChamCongId": 42, "trangThaiSCDuocTinh": "FIXING" }
```

Danh sách (`DanhSachServiceChargeNhanVien`):

```json
{ "serviceChargeId": 21, "page": 1, "pageSize": 20 }
```

Đọc cấu hình (`ThongTinServiceCharge`):

```json
{ "kyLuong": 42 }
```

Tạo mới (`CreateServiceCharge`):

```json
{
  "input": {
    "kyLuong": 42,
    "quyScThangTruoc": 1000000.50,
    "quyScThang": 25000000
  }
}
```

Chỉnh sửa (`UpdateServiceCharge`):

```json
{
  "id": 1,
  "input": {
    "kyLuong": 42,
    "quyScThangTruoc": 1000000.50,
    "quyScThang": 26000000
  }
}
```

Chuyển trạng thái (`UpdateTrangThaiServiceCharge`):

```json
{ "id": 1, "trangThai": "FIXING" }
```

Sau khi hoàn tất xử lý, gọi lại mutation trên với `trangThai: "COMPLETE"`.

Các ID dùng scalar `Long`. Frontend cần giữ nguyên độ chính xác của bigint nếu ID vượt
giới hạn số nguyên an toàn của JavaScript (`Number.MAX_SAFE_INTEGER`).

## Kiểm thử

`Tests/XepCaChecks` có tham số `--service-charge-checks` để kiểm tra nghiệp vụ và GraphQL,
`--service-charge-schema` để xuất SDL, `--service-charge-sql-checks` để kiểm tra SQL thực tế.
Kiểm thử SQL yêu cầu biến `HRMS_SC_TEST_CONNECTION` trỏ tới database có tiền tố `HRMS_SC_Test_`.
