# CRUD NhanVienCongViec

Endpoint: `POST /graphql`. Header: `Authorization: Bearer <access_token>`.
Mỗi kết quả trả về `isResults`, `message`, `data`.

## Danh sách và chi tiết

```graphql
query {
  danhSachNhanVienCongViec(maNhanVien: "NV0001", isActive: true) {
    isResults
    message
    data { id maNhanVien maBoPhan maChucVu ngayBoNhiem ngayKetThuc maNhanVienQuanLy isActive createdAt createdBy updatedAt updatedBy }
  }
  thongTinNhanVienCongViec(id: 1) {
    isResults
    message
    data { id maNhanVien maBoPhan maChucVu isActive }
  }
}
```

Có thể bỏ `maNhanVien` và `isActive` để lấy tất cả bản ghi. Danh sách sắp xếp theo `Id` giảm dần.

## Tạo

```graphql
mutation {
  themNhanVienCongViec(input: {
    maNhanVien: "NV0001"
    maBoPhan: "HR"
    maChucVu: "CV01"
    ngayBoNhiem: "2026-10-08T00:00:00Z"
    ngayKetThuc: null
    maNhanVienQuanLy: "NV0002"
    isActive: true
  }) {
    isResults
    message
    data { id maNhanVien maBoPhan maChucVu ngayBoNhiem isActive createdAt createdBy }
  }
}
```

`Id` được SQL Server tự sinh. Các mã trong ví dụ cần thay bằng mã thực tế.

## Sửa

```graphql
mutation {
  suaNhanVienCongViec(id: 1, input: {
    maNhanVien: "NV0001"
    maBoPhan: "HR"
    maChucVu: "CV02"
    ngayBoNhiem: "2026-10-08T00:00:00Z"
    ngayKetThuc: "2026-12-31T00:00:00Z"
    maNhanVienQuanLy: null
    isActive: false
  }) {
    isResults
    message
    data { id maChucVu ngayKetThuc isActive updatedAt updatedBy }
  }
}
```

Sửa thay thế toàn bộ các trường nghiệp vụ: gửi lại cả ba mã bắt buộc; các trường nullable bỏ qua sẽ thành `null`. `CreatedAt` và `CreatedBy` được giữ nguyên.

## Xóa

```graphql
mutation {
  xoaNhanVienCongViec(id: 1) { isResults message data }
}
```

Xóa trực tiếp bản ghi theo `Id`; thành công trả `data: true`.

## Quy tắc

- Mã nhân viên và quản lý tối đa 6 ký tự, mã bộ phận tối đa 2, mã chức vụ tối đa 4. Mã dùng ASCII in được, không có khoảng trắng bên trong; khoảng trắng đầu/cuối được loại bỏ.
- `NgayBoNhiem` và `NgayKetThuc` dùng GraphQL `DateTime`, lưu phần ngày vào SQL `date`. Ngày kết thúc không được trước ngày bổ nhiệm.
- `IsActive` giữ đúng tính nullable của schema; bỏ qua sẽ lưu `null`.
- Thời gian audit lấy từ SQL Server (`GETDATE()`); người tạo/sửa lấy từ claim `NameIdentifier` hoặc `sub` trong JWT, tối đa 20 ký tự.
- Không tự chuyển công việc khác sang không hoạt động. Xung đột unique index hiện có trả `EMPLOYEE_JOB_ALREADY_EXISTS`; lỗi FK trả `REFERENCE_CONFLICT`.
- Không tìm thấy bản ghi trả `NHAN_VIEN_CONG_VIEC_NOT_FOUND`; input sai trả `INVALID_INPUT`.

Kiểm tra tự động (không kết nối database):

```powershell
dotnet run --project Tests/NhanVienCongViecChecks/NhanVienCongViecChecks.csproj -p:UseAppHost=false -p:OutputPath=D:/Projects/Hospital/HrmsApi/obj/NhanVienCongViecVerify/
```
