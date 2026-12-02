# Hồ sơ BHXH nhân viên · Phase 1

API dùng bảng `dbo.BHXHHoSoNhanVien` theo schema đã cung cấp. Mỗi mã nhân viên có tối đa một hồ sơ. Trường `dangKyLanDau` trong GraphQL ánh xạ sang cột `DangKyMoi`.

| API | Chức năng |
| --- | --- |
| `danhSachHoSoBHXH(pageIndex, pageSize)` | Danh sách hồ sơ, kèm họ tên, giới tính, bộ phận và chức vụ hiện hành, ngày sinh, số điện thoại, địa chỉ thường trú và địa chỉ liên hệ. Phân trang từ 1, mặc định 20, tối đa 200 hồ sơ mỗi trang. |
| `lapToKhaiBHXH(maNV, input)` | Tạo hồ sơ cho nhân viên đã có trong hệ thống. Nếu mã nhân viên đã có hồ sơ, trả `BHXH_HO_SO_ALREADY_EXISTS`. |
| `capNhatToKhaiBHXH(maNV, input)` | Ghi lại các trường tờ khai. Trường tùy chọn không có trong input sẽ được lưu NULL. Hồ sơ đã chốt giữ trạng thái `CHOT_SO`. |
| `chotSoBHXH(maNV, input)` | Ghi `ngayChotSoBHXH`, `ngayNghiViec`, `soQuyetDinh` và chuyển sang `CHOT_SO`. Hai trường cuối có thể để trống. |
| `capSoBHXH(maNV, ngayCapSo)` | Ghi ngày cấp sổ và thông tin người cập nhật. |
| `xoaHoSoBHXH(maNV)` | Xóa bản ghi hồ sơ theo mã nhân viên. |
| `GET /api/bhxh/ho-so/{maNV}/to-khai.pdf` | Tải tờ khai TK1-TS một trang A4. |

Query và mutation gọi qua `POST /graphql`. Các ngày nghiệp vụ dùng định dạng `YYYY-MM-DD`. Danh sách và tải PDF yêu cầu quyền `BHXH_HO_SO_VIEW`. Các mutation yêu cầu `BHXH_HO_SO_MANAGE`. Admin, Manager và HR Staff được cấp quyền qua vai trò theo cấu hình chung của ứng dụng.

## Lập và sửa tờ khai

- `dangKyLanDau: true` cho phép để trống `soSoBHXH`, lưu trạng thái `CAP_MOI` và in “Cấp mới sổ bảo hiểm xã hội” ở mục [16].
- `dangKyLanDau: false` yêu cầu `soSoBHXH` gồm đúng 10 chữ số ASCII, lưu trạng thái `DIEU_CHINH` và in “Điều chỉnh thông tin đơn vị đóng bảo hiểm xã hội” ở mục [16].
- Nếu có nhập số sổ khi đăng ký lần đầu, giá trị phải vừa cột `varchar(15)`. Khi lập hoặc sửa, input chỉ nhận các trường tờ khai. Ngày cấp, ngày chốt, ngày nghỉ và số quyết định được nhập ở các nghiệp vụ riêng.
- Giá trị trạng thái cũ như `Đang giữ sổ` được diễn giải khi đọc theo cờ đăng ký và ngày chốt. Các lệnh cập nhật hoặc xóa hồ sơ không tồn tại trả `BHXH_HO_SO_NOT_FOUND`.

```graphql
mutation {
  lapToKhaiBHXH(
    maNV: "NV0001"
    input: { dangKyLanDau: true, ngayLapToKhai: "2026-11-06" }
  ) {
    isResults
    message
    data
  }
}
```

PDF điền dữ liệu từ hồ sơ BHXH và hồ sơ nhân viên. Mục [11.1] ưu tiên địa chỉ liên hệ rồi đến địa chỉ thường trú. Các mục thiếu dữ liệu nguồn, xác nhận và chữ ký để trống để điền khi in. Font mặc định là Times New Roman trên Windows và Liberation Serif trong Docker. Khi cần cấu hình font TTF, dùng `BHXH:PdfFonts:Regular`, `BHXH:PdfFonts:Bold` và `BHXH:PdfFonts:Italic`.

## Kiểm tra hồ sơ theo nhân viên

Gọi `kiemTraHoSoBHXH(maNV)` qua `POST /graphql`, yêu cầu quyền `BHXH_HO_SO_VIEW`.
Mã nhân viên được bỏ khoảng trắng hai đầu, phải là mã ASCII hợp lệ dài tối đa 6 ký tự.

```graphql
query {
  kiemTraHoSoBHXH(maNV: "NV0001") {
    isResults
    message
    data
  }
}
```

- `isResults: true, data: true`: nhân viên đã có hồ sơ BHXH, kể cả hồ sơ đã chốt sổ.
- `isResults: true, data: false`: nhân viên tồn tại nhưng chưa có hồ sơ BHXH.
- `isResults: false, message: "BHXH_EMPLOYEE_NOT_FOUND"`: mã nhân viên không tồn tại.
- Mã trống hoặc không hợp lệ trả `INVALID_INPUT`. Khi `isResults: false`, bỏ qua `data`.

Kết quả phản ánh dữ liệu tại thời điểm kiểm tra; khi lập tờ khai vẫn xử lý lỗi trùng hồ sơ như hiện tại.
