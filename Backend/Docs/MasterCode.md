# API MasterCode

Bảng dùng chung: `MasterCode(MaKey, TenGiaTri)`. Module theo cấu trúc
Controllers → Services → Repositories → SQL embedded của dự án.

## Quy tắc mã

- MaKey là chuỗi đúng 5 ký tự: `XX000`. Ví dụ `01001`, `01002` thuộc nhóm `01`.
- Hai ký tự phân loại chấp nhận chữ in hoa A-Z hoặc chữ số 0-9, tương thích cả mã cũ như DT001.
- Ba ký tự cuối là chữ số; giữ nguyên số 0 đầu. `000` cũng là hậu tố hợp lệ.
- Client truyền đầy đủ MaKey khi tạo. API này không tự sinh mã.
- Khi sửa chỉ cập nhật TenGiaTri; MaKey dùng xác định bản ghi, không đổi khóa/phân loại.
- PhanLoai trong response được suy ra từ 2 ký tự đầu; không tạo thêm cột database.
- Danh sách bắt buộc truyền phanLoai; keyword là tùy chọn, tìm theo MaKey/TenGiaTri tại DB.
- Chưa áp đặt mapping phân loại cho từng trường NhanVien vì mới có ví dụ nhóm tỉnh thành 01.

## GraphQL

Endpoint `/graphql`, header `Authorization: Bearer <access-token>`.
Response theo `ActionResults<T>`: isResults, message, data.

Lấy dữ liệu combobox tỉnh thành (value = maKey, label = tenGiaTri):

```graphql
query {
  danhSachMasterCode(phanLoai: "01", keyword: "") {
    isResults
    message
    data { maKey tenGiaTri phanLoai }
  }
}
```

```graphql
mutation {
  themMasterCode(input: { maKey: "01001", tenGiaTri: "Hà Nội" }) {
    isResults message data { maKey tenGiaTri phanLoai }
  }
}
```

```graphql
mutation {
  suaMasterCode(input: { maKey: "01001", tenGiaTri: "Thành phố Hà Nội" }) {
    isResults message data { maKey tenGiaTri phanLoai }
  }
}
```

```graphql
query {
  thongTinMasterCode(maKey: "01001") {
    isResults message data { maKey tenGiaTri phanLoai }
  }
}
```

```graphql
mutation {
  xoaMasterCode(maKey: "01001") { isResults message data }
}
```

## Dữ liệu và triển khai

- MaKey cần là PRIMARY KEY hoặc có UNIQUE constraint trong database.
- Chưa cung cấp độ dài cột TenGiaTri; API không tự đặt giới hạn hoặc cắt tên.
  Lỗi vượt độ dài cột SQL Server trả về INVALID_INPUT.
- Kiểm tra trùng mã và insert dùng cùng transaction với UPDLOCK/HOLDLOCK.
- Xóa bị chặn nếu NhanVien sử dụng mã ở một trong 7 trường MasterCode.
  Các bảng nghiệp vụ khác cần FK không cascade để bảo vệ tham chiếu và trả DELETE_CONFLICT.
- Mã lỗi: INVALID_INPUT, MASTER_CODE_NOT_FOUND, DUPLICATE_MASTER_CODE,
  DELETE_CONFLICT, INTERNAL_ERROR. Chi tiết lỗi hệ thống chỉ ghi phía server.
- Không tự thay đổi schema hoặc dữ liệu DB.

## Kiểm tra

Build thành công: 0 lỗi, 9 cảnh báo nullable có sẵn trong module Account.
Đã kiểm tra runtime: đăng ký đủ 5 thao tác GraphQL, yêu cầu đăng nhập,
phân loại sai độ dài/wildcard, mã sai định dạng, tên trống và validation sửa/xóa.
Chưa kiểm thử CRUD, cạnh tranh insert hoặc FK trên SQL Server thực tế.
