# CRUD Máy chấm công

Module MayChamCong thao tác bảng dbo.ThietBiChamCong hiện có; không thay đổi schema.

## Các điểm đã hoàn thiện

- Thêm MayChamCongRepositories, IMayChamCongServices/MayChamCongServices, GraphQL queries/mutations và đăng ký DI/embedded SQL.
- MaThietBi dùng int đúng schema IDENTITY. DiaDiem và LanDongBoCuoi nullable.
- Client không truyền CreatedAt/LanDongBoCuoi. CreatedAt lấy từ backend theo Asia/Ho_Chi_Minh, độ chính xác giây; LanDongBoCuoi chỉ do pipeline đồng bộ cập nhật.
- Sửa thiết bị không làm mất CreatedAt hoặc LanDongBoCuoi.
- Thao tác xóa dùng disable: IsActive=false, không xóa vật lý thiết bị hoặc lịch sử log/mapping. Gọi disable lại vẫn thành công. Có thể kích hoạt lại bằng cập nhật isActive=true.
- Mỗi thao tác ghi dùng transaction. Không tồn tại trả MAY_CHAM_CONG_NOT_FOUND, không commit một cập nhật rỗng.
- JWT bắt buộc, quyền Admin (0) hoặc HR (3), kiểm tra cả ở GraphQL và service.
- SQL chỉ SELECT/INSERT/UPDATE có tham số. INSERT dùng OUTPUT INSERTED để nhận ID tự sinh và dữ liệu thực tế; không tự sinh MaThietBi.

## Tạo

```graphql
mutation {
  taoMayChamCongMoi(input: {
    tenThietBi: "Máy chấm công sảnh"
    diaDiem: "Sảnh tầng 1"
    loaiThietBi: "RONALDJACK7000C"
    isActive: true
  }) {
    isResults message
    data { maThietBi tenThietBi diaDiem loaiThietBi isActive lanDongBoCuoi createdAt }
  }
}
```

LoaiThietBi chỉ là nhãn danh mục thiết bị (varchar 30), không xác nhận SDK/giao thức kết nối. Tên bắt buộc 1–120 ký tự, địa điểm tối đa 200, loại thiết bị 1–30 ký tự ASCII in được. Khoảng trắng ở hai đầu được loại bỏ; địa điểm trống lưu NULL. Không tự thêm quy tắc trùng tên khi database chưa có ràng buộc này.

## Danh sách / chi tiết

```graphql
query {
  danhSachMayChamCong(keyword: "sảnh", isActive: true) {
    isResults message
    data { maThietBi tenThietBi diaDiem loaiThietBi isActive lanDongBoCuoi createdAt }
  }
  chiTietMayChamCong(maThietBi: 1) {
    isResults message
    data { maThietBi tenThietBi diaDiem loaiThietBi isActive lanDongBoCuoi createdAt }
  }
}
```

keyword và isActive đều tùy chọn. Bỏ isActive để lấy cả thiết bị đã vô hiệu hóa. Keyword tìm chuỗi con trong tên/địa điểm/loại; tối đa 200 ký tự. Sắp xếp active trước, rồi tên và mã. Không có dữ liệu trả data=[].

## Cập nhật

```graphql
mutation {
  capNhatMayChamCong(input: {
    maThietBi: 1
    tenThietBi: "Máy chấm công nhân viên"
    diaDiem: "Lối nhân viên"
    loaiThietBi: "RONALDJACK7000C"
    isActive: true
  }) {
    isResults message
    data { maThietBi tenThietBi diaDiem loaiThietBi isActive lanDongBoCuoi createdAt }
  }
}
```

Cập nhật thay toàn bộ các trường nghiệp vụ trên; bỏ diaDiem sẽ lưu NULL. Không cập nhật cột LanDongBoCuoi và CreatedAt.

## Vô hiệu hóa (Delete mềm)

```graphql
mutation {
  disableMayChamCong(input: { maThietBi: 1 }) {
    isResults message data
  }
}
```

## Constants và kiểm thử

MayChamCongConstants chứa giới hạn schema, múi giờ, giá trị disabled và mã lỗi MAY_CHAM_CONG_NOT_FOUND/MAY_CHAM_CONG_DUPLICATE. Các mã mới đã thêm vào fe-error-messages.vi.json. Lỗi chung dùng constants hiện có.

Kiểm thử: `dotnet run --project Tests/XepCaChecks -- --may-cham-cong-checks`.
Kiểm thử dùng repository/ADO.NET giả và GraphQL executor; chưa xác minh ghi dữ liệu SQL Server thực tế trong môi trường kết nối SSPI bị lỗi.
