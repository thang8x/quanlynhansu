# API danh mục phụ cấp

Endpoint: `POST /graphql`. Tất cả thao tác yêu cầu `Authorization: Bearer <access_token>`.
Bảng `dbo.DanhMucPhuCap` phải tồn tại theo DDL đã cung cấp. SQL CRUD được nhúng trong assembly, không cần tạo stored procedure.

## Dữ liệu

| Trường | Quy tắc |
| --- | --- |
| maPhuCap | Bắt buộc, tối đa 5 ký tự ASCII hiển thị, không có khoảng trắng bên trong. Khóa chính, không đổi khi sửa. |
| tenPhuCap | Bắt buộc, tối đa 100 ký tự Unicode. |
| loaiTinh | Bắt buộc, 1 ký tự ASCII hiển thị. |
| donViThoiGian | Bắt buộc, số nguyên 32 bit. |

Chuỗi được trim trước khi lưu. Chưa áp dụng enum hoặc giới hạn dấu cho `donViThoiGian` vì DDL chưa quy định ý nghĩa nghiệp vụ; `loaiTinh` cũng chưa giới hạn tập mã. Giá trị trong ví dụ chỉ minh họa.

## Danh sách và chi tiết

```graphql
query {
  danhSachDanhMucPhuCap(keyword: "ăn") {
    isResults
    message
    data { maPhuCap tenPhuCap loaiTinh donViThoiGian }
  }
  thongTinDanhMucPhuCap(maPhuCap: "PC001") {
    isResults
    message
    data { maPhuCap tenPhuCap loaiTinh donViThoiGian }
  }
}
```

`keyword` không bắt buộc, tìm theo mã hoặc tên bằng SQL LIKE, hỗ trợ wildcard `%`, `_`, `[]`. Danh sách sắp xếp theo mã, chưa phân trang.

## Thêm

```graphql
mutation {
  themDanhMucPhuCap(input: {
    maPhuCap: "PC001"
    tenPhuCap: "Phụ cấp ăn trưa"
    loaiTinh: "A"
    donViThoiGian: 1
  }) {
    isResults
    message
    data { maPhuCap tenPhuCap loaiTinh donViThoiGian }
  }
}
```

## Sửa

```graphql
mutation {
  suaDanhMucPhuCap(input: {
    maPhuCap: "PC001"
    tenPhuCap: "Phụ cấp tiền ăn"
    loaiTinh: "A"
    donViThoiGian: 1
  }) {
    isResults
    message
    data { maPhuCap tenPhuCap loaiTinh donViThoiGian }
  }
}
```

Sửa yêu cầu toàn bộ trường, không phải cập nhật từng phần.

## Xóa

```graphql
mutation {
  xoaDanhMucPhuCap(maPhuCap: "PC001") {
    isResults
    message
    data
  }
}
```

Xóa vật lý; chặn nếu mã đang xuất hiện trong `HopDongLaoDongPhuCap`, kể cả bản ghi không active. Các khóa ngoại khác được SQL Server kiểm soát.

## Kết quả và lỗi

Thành công: `isResults: true`, `message: ""`. Thất bại nghiệp vụ: `isResults: false`, `message` chứa mã lỗi; `data` null với đối tượng, false với thao tác xóa. Lỗi xác thực hoặc sai kiểu GraphQL nằm trong `errors`.

| Mã | Ý nghĩa |
| --- | --- |
| INVALID_INPUT | Dữ liệu sai định dạng hoặc độ dài |
| PHU_CAP_NOT_FOUND | Mã không tồn tại |
| DUPLICATE_PHU_CAP | Trùng khóa chính |
| DELETE_CONFLICT | Phụ cấp đang được hợp đồng sử dụng |
| REFERENCE_CONFLICT | Vi phạm ràng buộc tham chiếu của database |
| INTERNAL_ERROR | Lỗi khác, chi tiết được ghi log server |

## Tích hợp hợp đồng hiện tại

Module hợp đồng hiện kiểm tra và đọc tên phụ cấp từ `MasterCode` trong `HopDong_InsertAllowance.sql` và `HopDong_Allowances.sql`. CRUD này quản lý bảng riêng `DanhMucPhuCap`, chưa chuyển nguồn dữ liệu hoặc đồng bộ với `MasterCode`. Vì vậy thêm mã ở đây chưa đủ để dùng mã đó trong luồng tạo hợp đồng hiện tại.

## Kiểm tra

`Tests/DanhMucPhuCapChecks` kiểm tra validation, chuẩn hóa dữ liệu, kết quả không tìm thấy, commit thành công, GraphQL schema và SQL embedded resources bằng repository giả lập. Chưa chạy CRUD trên SQL Server thực tế.
