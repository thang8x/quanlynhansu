# CRUD Ngày lễ

API GraphQL theo ActionResults hiện có, tất cả thao tác yêu cầu JWT hợp lệ. SQL chỉ SELECT/INSERT/UPDATE/DELETE với tham số; không thay đổi schema.

## Tạo

```graphql
mutation {
  createNgayLe(input: {
    tenNgayLe: "Quốc khánh"
    tuNgay: "2026-09-02T00:00:00Z"
    denNgay: "2026-09-02T00:00:00Z"
    nam: 2026
    loaiNgayLe: "L"
    ghiChu: "Ngày nghỉ lễ"
    trangThai: true
  }) {
    isResults
    message
    data { id tenNgayLe tuNgay denNgay nam loaiNgayLe ghiChu trangThai createdAt createdBy }
  }
}
```

`L` chỉ là ví dụ, thay bằng mã nghiệp vụ thực tế. LoaiNgayLe bắt buộc một ký tự ASCII in được; chưa giới hạn danh mục vì chưa có quy tắc mã.

## Danh sách và chi tiết

```graphql
query {
  danhSachNgayLe(nam: 2026, trangThai: true, keyword: "Quốc") {
    isResults
    message
    data { id tenNgayLe tuNgay denNgay nam loaiNgayLe ghiChu trangThai }
  }
  thongTinNgayLe(id: 1) {
    isResults
    message
    data { id tenNgayLe tuNgay denNgay createdAt createdBy updatedAt updatedBy }
  }
}
```

Các bộ lọc nam, loaiNgayLe, trangThai, keyword đều tùy chọn. Bỏ trangThai để xem cả đang hoạt động và đã ngừng. Keyword tìm chuỗi con trong tên ngày lễ. Sắp theo TuNgay giảm dần, sau đó Id giảm dần. Không có kết quả trả data=[].

## Sửa

```graphql
mutation {
  updateNgayLe(id: 1, input: {
    tenNgayLe: "Quốc khánh"
    tuNgay: "2026-09-02T00:00:00Z"
    denNgay: "2026-09-03T00:00:00Z"
    nam: 2026
    loaiNgayLe: "L"
    trangThai: true
    ghiChu: "Cập nhật khoảng ngày"
  }) {
    isResults
    message
    data { id tenNgayLe tuNgay denNgay updatedAt updatedBy }
  }
}
```

Sửa thay toàn bộ trường nghiệp vụ; bỏ ghiChu sẽ lưu NULL. CreatedAt/CreatedBy được giữ nguyên.

## Xóa

```graphql
mutation {
  deleteNgayLe(id: 1) { isResults message data }
}
```

Xóa vật lý theo Id. Để chỉ ngừng sử dụng, gọi updateNgayLe với trangThai=false. Nếu bị ràng buộc khóa ngoại, trả REFERENCE_CONFLICT.

## Validation và audit

- Id do IDENTITY sinh khi tạo; client không truyền Id vào input tạo.
- TenNgayLe sau trim: 1–150 ký tự; GhiChu tối đa 500 ký tự.
- TuNgay và DenNgay là ngày, DenNgay >= TuNgay, hai đầu mút tính cả ngày. GraphQL sử dụng DateTime theo convention dự án; nên gửi 00:00:00Z như ví dụ, API lấy phần Date và lưu SqlDbType.Date.
- Nam: 1–9999. Không ép khoảng ngày phải cùng Nam, cho phép kỳ lễ qua năm.
- CreatedBy/UpdatedBy lấy từ JWT, tối đa 50 ký tự. Thời điểm audit do backend lấy theo Asia/Ho_Chi_Minh, lưu datetime2(7). Client không truyền audit.
- Tạo/sửa/xóa mỗi thao tác là một câu SQL nguyên tử. Không tự thêm kiểm tra tên trùng hoặc khoảng lễ trùng khi chưa có quy định.
- Lỗi: NGAY_LE_NOT_FOUND, NGAY_LE_INVALID_DATE_RANGE; tái sử dụng INVALID_INPUT, INVALID_CURRENT_USER, REFERENCE_CONFLICT, INTERNAL_ERROR. Đã bổ sung key mới vào fe-error-messages.vi.json.

Kiểm thử: `dotnet run --project Tests/XepCaChecks -- --ngay-le-checks`.
