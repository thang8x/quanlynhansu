# CRUD Chức vụ và Bộ phận

API GraphQL tại `POST /graphql`. Tất cả thao tác yêu cầu `Authorization: Bearer <access-token>`.
Kết quả có dạng `{ isResults, message, data }`; kiểm tra `isResults` trước khi dùng `data`.

## Quy tắc dữ liệu

- Mã chức vụ bắt buộc, tối đa 4 ký tự; `ChucVu.MaBoPhan` tùy chọn, tối đa 2 ký tự. Khóa `BoPhan.MaBoPhan` bắt buộc, đúng 2 ký tự. Mã dùng ASCII không có khoảng trắng bên trong.
- Tên bắt buộc, tối đa 50 ký tự Unicode. Mã và tên được trim trước khi lưu.
- `TruongBoPhan` tùy chọn, tối đa 6 ký tự; chuỗi trắng chuyển thành null. DDL cung cấp chưa có khóa ngoại tới nhân viên nên chưa áp đặt kiểm tra quan hệ này.
- Ba trường decimal cho phép null, từ -9999999999.99 đến 9999999999.99, tối đa 2 chữ số thập phân, không tự làm tròn. DDL chưa yêu cầu giá trị không âm.
- Mã do client truyền, không tự sinh. Sửa dùng mã xác định bản ghi và thay thế toàn bộ trường còn lại; trường tùy chọn bỏ qua sẽ thành null.
- Cột char được bỏ khoảng trắng cuối khi đọc để kết quả thống nhất với thêm/sửa.
- Ghi dữ liệu dùng transaction và SQL parameters. Xóa là xóa cứng, chặn các tham chiếu trong TiepNhanNhanSu và NhanVienCongViec.

## Chức vụ

```graphql
query {
  danhSachChucVu(keyword: "Trưởng", maBoPhan: "01") {
    isResults message
    data { maChucVu maBoPhan tenChucVu phuCapChucVu luongCoBan heSoLuong }
  }
  thongTinChucVu(maChucVu: "CV01") {
    isResults message
    data { maChucVu maBoPhan tenChucVu phuCapChucVu luongCoBan heSoLuong }
  }
}
```

Bỏ `maBoPhan` để lấy chức vụ thuộc mọi bộ phận. Có thể kết hợp bộ lọc này với `keyword`; từ khóa tìm theo mã hoặc tên và kết quả sắp xếp theo mã chức vụ.

```graphql
mutation {
  themChucVu(input: {
    maChucVu: "CV01", maBoPhan: "01", tenChucVu: "Trưởng phòng",
    phuCapChucVu: 1500000, luongCoBan: 8000000, heSoLuong: 2.34
  }) {
    isResults message
    data { maChucVu maBoPhan tenChucVu phuCapChucVu luongCoBan heSoLuong }
  }
}
```

```graphql
mutation {
  suaChucVu(input: {
    maChucVu: "CV01", maBoPhan: "01", tenChucVu: "Trưởng phòng",
    phuCapChucVu: null, luongCoBan: 9000000, heSoLuong: 2.5
  }) {
    isResults message
    data { maChucVu maBoPhan tenChucVu phuCapChucVu luongCoBan heSoLuong }
  }
}
```

```graphql
mutation {
  xoaChucVu(maChucVu: "CV01") { isResults message data }
}
```

## Bộ phận

```graphql
query {
  danhSachBoPhan {
    isResults message
    data { maBoPhan tenBoPhan truongBoPhan }
  }
  thongTinBoPhan(maBoPhan: "HC") {
    isResults message
    data { maBoPhan tenBoPhan truongBoPhan }
  }
}
```

Danh sách bộ phận cũng nhận keyword tùy chọn.

```graphql
mutation {
  themBoPhan(input: { maBoPhan: "HC", tenBoPhan: "Hành chính", truongBoPhan: null }) {
    isResults message
    data { maBoPhan tenBoPhan truongBoPhan }
  }
}
```

```graphql
mutation {
  suaBoPhan(input: { maBoPhan: "HC", tenBoPhan: "Hành chính nhân sự", truongBoPhan: "000001" }) {
    isResults message
    data { maBoPhan tenBoPhan truongBoPhan }
  }
}
```

```graphql
mutation {
  xoaBoPhan(maBoPhan: "HC") { isResults message data }
}
```

## Mã lỗi

| message | Ý nghĩa |
| --- | --- |
| INVALID_INPUT | Thiếu dữ liệu, quá dài hoặc vượt giới hạn decimal(12,2) |
| CHUC_VU_NOT_FOUND / BO_PHAN_NOT_FOUND | Không tìm thấy mã khi đọc chi tiết, sửa hoặc xóa |
| DUPLICATE_CHUC_VU / DUPLICATE_BO_PHAN | Trùng khóa hoặc ràng buộc unique |
| DELETE_CONFLICT | Đang được tham chiếu trong tuyển dụng hoặc công việc nhân viên |
| REFERENCE_CONFLICT | Vi phạm ràng buộc tham chiếu/check trong database |
| INTERNAL_ERROR | Lỗi khác; xem chi tiết trong server log |

## Database và kiểm tra

`Sql/ChucVu_BoPhan_CreateTables.sql` sửa cú pháp thành `decimal(12, 2)`, chỉ tạo bảng chưa có, không thay đổi bảng có sẵn. Chạy thủ công nếu cần tạo bảng.
Các SQL CRUD được nhúng vào assembly, không phải stored procedures, không cần chạy riêng khi triển khai.
SQL xóa dùng các bảng dbo.TiepNhanNhanSu và dbo.NhanVienCongViec của HRMS; database chỉ có hai bảng danh mục chưa đủ để chạy xóa.
Các quan hệ khác và tính toàn vẹn khi có ghi đồng thời cần khóa ngoại phù hợp trong database.

Build: `dotnet build --no-restore`.
Kiểm tra trên database thử nghiệm trước triển khai: thêm/đọc/sửa/xóa, trùng mã, mã không tồn tại, giá trị null, decimal biên và xóa bản ghi đang được tham chiếu.

Kết quả kiểm tra lần cập nhật này: build thành công ở `obj/ChucVuBoPhanVerified` (0 lỗi; 11 cảnh báo có sẵn ở Account/NhanVien). Hai service danh mục không còn cảnh báo nullable. Chưa xác nhận smoke test HTTP do tiến trình kiểm thử chưa lắng nghe cổng 5189; chưa chạy CRUD trên SQL Server và chưa thay đổi dữ liệu/schema của database.
