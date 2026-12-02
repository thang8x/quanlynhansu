# CRUD cấu hình tỷ lệ BHXH

Endpoint `POST /graphql`, header `Authorization: Bearer <token>`. Cần bảng dbo.BHXHCauHinhTyLe theo DDL đã cung cấp; API không tự chạy DDL lên database. Module hiện quản lý cấu hình BHXH/BHYT/BHTN; dữ liệu thuế cần schema riêng.

| API | Công dụng |
| --- | --- |
| danhSachBHXHCauHinhTyLe | Danh sách phân trang; lọc ApDung và ngày hiệu lực |
| thongTinBHXHCauHinhTyLe | Chi tiết theo maCauHinh |
| createBHXHCauHinhTyLe | Thêm, trả mã identity và bản ghi đã lưu |
| updateBHXHCauHinhTyLe | Sửa theo maCauHinh, trả bản ghi đã lưu |
| deleteBHXHCauHinhTyLe | Xóa theo maCauHinh, trả true khi xóa được |

## Danh sách và chi tiết

```graphql
query {
  danhSachBHXHCauHinhTyLe(apDung: true, ngay: "2026-11-04", pageIndex: 1, pageSize: 20) {
    isResults message
    data {
      pageIndex pageSize totalRecords totalPages
      items {
        maCauHinh tuNgay denNgay
        tyLeDNBHXH tyLeDNBHYT tyLeDNBHTN
        tyLeNLDBHXH tyLeNLDBHYT tyLeNLDBHTN
        ghiChu apDung createdBy createdAt updatedBy updatedAt
      }
    }
  }
  thongTinBHXHCauHinhTyLe(maCauHinh: 1) {
    isResults message
    data { maCauHinh tuNgay denNgay apDung }
  }
}
```

Bộ lọc đều tùy chọn. `ngay` chọn các cấu hình có `TuNgay <= ngay` và `DenNgay >= ngay` hoặc DenNgay NULL. Cả hai đầu ngày đều bao gồm. Bỏ ApDung sẽ lấy cả bật/tắt. Cho phép nhiều cấu hình có thời gian giao nhau; bộ lọc trả tất cả bản ghi phù hợp.

Trang bắt đầu từ 1, mặc định 20 dòng, tối đa 200. Sắp xếp TuNgay DESC, MaCauHinh DESC. Trang vượt tổng số trang trả items rỗng và giữ totalRecords. Count và items được lấy trong một command SQL với hai result set.

## Thêm / sửa

```graphql
mutation Them($input: BHXHCauHinhTyLeInput!) {
  createBHXHCauHinhTyLe(input: $input) {
    isResults message
    data { maCauHinh tuNgay denNgay apDung createdBy createdAt }
  }
}
```

Variables — dữ liệu thử nghiệm, FE nhập các tỷ lệ đã được nghiệp vụ xác nhận:

```json
{
  "input": {
    "tuNgay": "2026-11-04",
    "denNgay": null,
    "tyLeDNBHXH": 1.25,
    "tyLeDNBHYT": 2.5,
    "tyLeDNBHTN": 3,
    "tyLeNLDBHXH": 4,
    "tyLeNLDBHYT": 5,
    "tyLeNLDBHTN": 6,
    "ghiChu": "Dữ liệu thử nghiệm",
    "apDung": true
  }
}
```

```graphql
mutation Sua($maCauHinh: Int!, $input: BHXHCauHinhTyLeInput!) {
  updateBHXHCauHinhTyLe(maCauHinh: $maCauHinh, input: $input) {
    isResults message
    data { maCauHinh apDung updatedBy updatedAt }
  }
}
```

Sửa truyền đầy đủ input giống thêm. Mã cấu hình do SQL identity tạo, FE dùng mã được trả về. `TuNgay` bắt buộc, `DenNgay` NULL nghĩa là chưa có ngày kết thúc. Các trường ngày dùng GraphQL Date (YYYY-MM-DD). Sáu tỷ lệ là phần trăm 0–100, tối đa 2 chữ số thập phân; ví dụ 1.25 là 1,25%. Giá trị không hợp lệ bị từ chối trước khi gọi repository, tránh SQL tự làm tròn. ApDung mặc định true nếu bỏ khỏi input. GhiChu tối đa 255 ký tự sau trim, chuỗi trắng lưu NULL.

CreatedBy/UpdatedBy lấy từ tài khoản JWT, tối đa 20 ký tự theo schema, không lấy từ FE. Thêm ghi CreatedAt/CreatedBy; sửa giữ thông tin tạo và ghi UpdatedAt/UpdatedBy. Giờ audit dùng UTC+7. Update mã không tồn tại trả BHXH_CAU_HINH_NOT_FOUND.

## Xóa / tắt áp dụng

```graphql
mutation {
  deleteBHXHCauHinhTyLe(maCauHinh: 1) { isResults message data }
}
```

Delete xóa vật lý. Nếu bản ghi được bảng khác tham chiếu bằng FK, trả mã ReferenceConflict hiện có của project. Có thể giữ cấu hình lịch sử bằng update với ApDung=false. Xem/sửa/xóa mã không tồn tại trả BHXH_CAU_HINH_NOT_FOUND. Các lỗi ngày/tỷ lệ dùng BHXH_INVALID_DATE_RANGE và BHXH_INVALID_RATE; exception SQL chi tiết chỉ ghi log.

API yêu cầu đăng nhập, theo convention các API danh mục hiện có. Thao tác ghi là một câu SQL nguyên tử, INSERT/UPDATE trả bản ghi qua OUTPUT; toàn bộ giá trị dùng SqlParameter, decimal đặt Precision=5, Scale=2. Constants nằm trong Constants/BHXHConstants.cs.

## Kiểm thử

```powershell
dotnet run --project Tests/BHXHChecks/BHXHChecks.csproj
powershell -NoProfile -ExecutionPolicy Bypass -File Tests/BHXHChecks/RunIsolatedSqlChecks.ps1
```

Bộ SQL tạo LocalDB CodexHrmsBHXH_GUID riêng, dùng tempdb, từ chối server khác và instance có sẵn bảng trùng tên. Script dọn bảng và xóa instance sau kiểm thử; không đọc appsettings để kết nối database nghiệp vụ.

Kết quả xác minh: build thành công; 41 kiểm tra service/GraphQL và 13 kiểm tra repository trên SQL Server LocalDB 15.0.4382.1 đạt. Instance kiểm thử đã được dọn. Các cảnh báo nullable hiện hữu của project còn được giữ.
