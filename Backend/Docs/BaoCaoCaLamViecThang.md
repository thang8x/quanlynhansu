# Báo cáo ca làm việc theo tháng

API gọi store hiện có `dbo.sp_BaoCaoCaLamViec_Thang` trong database đang cấu hình. Endpoint `POST /graphql`, header `Authorization: Bearer <access_token>`.

## Query

```graphql
query BaoCaoCaLamViecThang($nam: Int!, $thang: Int!, $maBoPhan: String, $maNhanVien: String) {
  baoCaoCaLamViecThang(nam: $nam, thang: $thang, maBoPhan: $maBoPhan, maNhanVien: $maNhanVien) {
    isResults
    message
    data {
      nam
      thang
      soNgayTrongThang
      cotNgay { ngayTrongThang ngay }
      nhanVien {
        tt
        maNhanVien
        hoVaTen
        maBoPhan
        boPhan
        maChucVu
        chucVu
        cacNgay { ngayTrongThang giaTri }
        al
        do
        ph
        ul
        congHuongLuong
      }
    }
  }
}
```

Variables:

```json
{
  "nam": 2026,
  "thang": 10,
  "maBoPhan": null,
  "maNhanVien": null
}
```

- `nam`: 2000–2100, đúng giới hạn store.
- `thang`: 1–12; API tự dựng 28/29/30/31 cột, đúng năm nhuận.
- `maBoPhan`, `maNhanVien`: tùy chọn; tối đa 2/6 ký tự ASCII; bỏ qua hoặc gửi null để không lọc. Khoảng trắng đầu/cuối được loại bỏ, chuỗi trắng chuyển thành SQL NULL.

## Dựng bảng UI

Bốn cột cố định: `TT`, `Họ và tên`, `Bộ phận`, `Chức vụ` lấy từ `tt`, `hoVaTen`, `boPhan`, `chucVu`.

Duyệt `data.cotNgay` để tạo cột ngày; tiêu đề là `ngayTrongThang`. Với mỗi dòng, duyệt `cacNgay` theo cùng thứ tự để lấy `giaTri`. Cả hai danh sách đều sắp xếp từ ngày 1 đến ngày cuối tháng. Ô chưa có phân công trả `giaTri: null`, UI hiển thị trống. Mã trong ô giữ nguyên từ store, ví dụ `DO000`, `AL`, ký hiệu ca; không tự đổi tên mã ca/nghỉ.

Năm cột cuối: `al`, `do`, `ph`, `ul`, `congHuongLuong`.

| API | Cột SQL | Ý nghĩa mapping |
| --- | --- | --- |
| `hoVaTen` | `HoTen` | Họ tên nhân viên |
| `boPhan` | `TenBoPhan` | Tên bộ phận |
| `chucVu` | `TenChucVu` | Tên chức vụ |
| `cacNgay[i].giaTri` | `[01]`…`[31]` | Đọc theo tên cột; không phụ thuộc thứ tự STRING_AGG |
| `al` | `AL` | Tổng AL từ store |
| `do` | `DO` | Tổng DO từ store |
| `ph` | `PH` | Tổng PH từ store |
| `ul` | `CL` | Theo xác nhận: UL là tên hiển thị của CL |
| `congHuongLuong` | `CongTinhLuong` | Tổng công tính lương từ store |

Có thể query thêm `cl` và `cong` để xem nguyên số liệu tương ứng từ store. API không tính lại tổng và không thay đổi procedure.

Báo cáo rỗng vẫn có đầy đủ `cotNgay`, còn `nhanVien: []`. Giữ nguyên từng dòng và thứ tự store trả về; một nhân viên có thể có nhiều dòng nếu làm việc ở nhiều bộ phận/chức vụ trong tháng. Store chỉ lấy các nhân viên có phân công trong tháng.

`isResults: false` trả mã lỗi chung của module Xếp ca khi input sai, thiếu user hoặc lỗi database; không lộ nội dung exception SQL. Database cấu hình phải có store cùng tên và cấu trúc đã cung cấp.

## Kiểm tra offline

```powershell
dotnet run --project Tests/BaoCaoCaChecks/BaoCaoCaChecks.csproj -p:UseAppHost=false -p:NuGetAudit=false -p:OutputPath=D:/Projects/Hospital/HrmsApi/obj/BaoCaoCaVerify/
```

Kiểm tra lịch, mapping cột ngày động/NULL, mapping UL=CL, công hưởng lương, filters, authentication, SQL parameters và schema GraphQL. Chưa chạy tích hợp với SQL Server thực tế.
