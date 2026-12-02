# Báo cáo đi muộn, về sớm

Ba API dùng chung nguồn `dbo.VwDiMuonVeSom` trong database HRMS được cấu hình cho ứng dụng.
JWT: `Authorization: Bearer <token>`.

| API | Địa chỉ |
| --- | --- |
| Dữ liệu UI, phân trang | GraphQL `diMuonVeSom(input)` tại `POST /graphql` |
| Xuất PDF | `GET /api/di-muon-ve-som/export-pdf` |
| Xuất Excel | `GET /api/di-muon-ve-som/export-excel` |

## Bộ lọc chung

| Tham số | Bắt buộc | Quy tắc |
| --- | --- | --- |
| `thang` | Có | 1–12 |
| `nam` | Có | 1753–9998 |
| `ten` | Không | Tìm chứa trong `HoVaTen`, tối đa 100 ký tự; bỏ qua hoa/thường và dấu tiếng Việt |
| `maBoPhan` | Không | Mã bộ phận tối đa 2 ký tự |

Chuỗi trắng được coi như bỏ lọc; mã bộ phận được trim và viết hoa.
Các ký tự `%`, `_`, `[`, `~`, dấu nháy trong tên được tìm như ký tự thông thường.
Không nội suy dữ liệu người dùng vào SQL.

Tháng/năm được chuyển thành khoảng ngày lịch `[ngày đầu tháng, ngày đầu tháng kế tiếp)`
trên `NgayChamCong`. Không gọi `MONTH`/`YEAR` trên cột trong điều kiện của API.
View hiện tại sinh `Thang`/`Nam` từ chính ngày chấm công này.

Admin (`0`), HR (`3`) xem/xuất mọi bộ phận. HOD (`4`) mặc định lọc bộ phận trong claim `MaBoPhan`;
yêu cầu bộ phận khác bị từ chối. Các vai trò khác không có quyền truy cập báo cáo này.
Phạm vi bộ phận được đưa vào SQL và áp dụng giống nhau cho cả ba API.

## 1. Query UI

```graphql
query DiMuonVeSom($input: DiMuonVeSomInput!) {
  diMuonVeSom(input: $input) {
    isResults
    message
    data {
      pageIndex
      pageSize
      totalRecords
      totalPages
      items {
        thang nam
        maNhanVien hoVaTen ngaySinh gioiTinh
        maBoPhan tenBoPhan
        maCa tenCa gioBatDau gioKetThuc tinhCaDem
        ngayChamCong gioVao gioRa
        diTre veSom tinhTrang
      }
    }
  }
}
```

Variables:

```json
{
  "input": {
    "thang": 10,
    "nam": 2026,
    "ten": "Nguyễn",
    "maBoPhan": "01",
    "pageIndex": 1,
    "pageSize": 20
  }
}
```

`pageIndex` bắt đầu 1; `pageSize` mặc định 20, từ 1 đến 200.
Query trả đủ 19 cột của view và metadata phân trang.
Ngày sinh/ngày công dùng GraphQL `Date` (`YYYY-MM-DD`), giờ ca là chuỗi `HH:mm:ss`.
`TinhCaDem`, ca và ngày công có thể `null` theo metadata view.
Giờ vào/ra giữ nguyên chuỗi nguồn, gồm `"-"` khi thiếu giờ chấm công.
`DiTre`/`VeSom` là số phút, lấy từ các cột `SoPhutDiTre`/`SoPhutVeSom` trong định nghĩa view.
Không có dữ liệu: `items:[]`, `totalRecords:0`, `totalPages:0`.
Trang vượt tổng trang vẫn trả tổng bản ghi và `items:[]`.

Sắp xếp bộ phận, mã nhân viên, ngày công, mã ca, giờ vào/ra, số phút đi trễ/về sớm, tình trạng.
COUNT và trang dữ liệu được đọc trong một lần gọi SQL.

## 2. Xuất PDF

```http
GET /api/di-muon-ve-som/export-pdf?thang=10&nam=2026&ten=Nguy%E1%BB%85n&maBoPhan=01
Authorization: Bearer <token>
```

HTTP 200, `Content-Type: application/pdf`, file `DiMuonVeSom_2026_10.pdf`.
PDF khổ A3 ngang, nhúng font Unicode, có bộ lọc, tổng số bản ghi/tổng số phút,
thời điểm lập theo UTC+7, tiêu đề lặp mỗi trang và số trang.
Tháng/năm hiển thị ở tiêu đề; mã và tên bộ phận được ghép trong cùng cột để bảng dễ đọc.

## 3. Xuất Excel

```http
GET /api/di-muon-ve-som/export-excel?thang=10&nam=2026&ten=Nguy%E1%BB%85n&maBoPhan=01
Authorization: Bearer <token>
```

HTTP 200, `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`,
file `DiMuonVeSom_2026_10.xlsx`.
Excel gồm 19 cột nguồn và STT, header tiếng Việt, AutoFilter, cố định tiêu đề và cột định danh,
ngày/giờ có định dạng native của Excel, số phút là ô số. Chuỗi từ database luôn là ô text,
kể cả chuỗi bắt đầu bằng `=`, để không biến dữ liệu thành công thức.

Cả hai API xuất **toàn bộ dữ liệu khớp bộ lọc**, độc lập với trang đang xem ở UI.
Không truyền `pageIndex`/`pageSize` cho API xuất.
Không có dữ liệu vẫn nhận được file hợp lệ với thông báo không có dữ liệu.
HTTP download dùng `Content-Disposition: attachment` và `Cache-Control: no-store`.

Ví dụ frontend tải file:

```javascript
const params = new URLSearchParams({ thang: "10", nam: "2026", ten: "Nguyễn", maBoPhan: "01" });
const response = await fetch(`/api/di-muon-ve-som/export-excel?${params}`, {
  headers: { Authorization: `Bearer ${token}` }
});
if (!response.ok) throw await response.json();
const url = URL.createObjectURL(await response.blob());
const anchor = document.createElement("a");
anchor.href = url;
anchor.download = "DiMuonVeSom_2026_10.xlsx";
anchor.click();
URL.revokeObjectURL(url);
```

## Lỗi và cấu hình

GraphQL trả `isResults:false`, `data:null`, `message` là mã lỗi.
REST trả JSON `{ "code": "..." }` khi có lỗi.

| Mã | REST HTTP | Ý nghĩa |
| --- | --- | --- |
| `INVALID_INPUT` | 400 | Bộ lọc hoặc phân trang không hợp lệ |
| `INVALID_CURRENT_USER` | 401 | Thiếu danh tính tài khoản hợp lệ |
| `ACCESS_DENIED` | 403 | Không có quyền hoặc yêu cầu sai bộ phận |
| `REPORT_EXPORT_TOO_MANY_ROWS` | 413 | Số dòng vượt giới hạn cấu hình; thu hẹp bộ lọc |
| `REPORT_PDF_FONT_NOT_FOUND` | 500 | Máy chủ thiếu font PDF được cấu hình |
| `INTERNAL_ERROR` | 500 | Lỗi ngoài dự kiến; chi tiết chỉ ghi log máy chủ |

JWT thiếu/sai sẽ bị middleware từ chối trước khi truy cập báo cáo.
Giới hạn xuất mặc định 100.000 dòng; nếu vượt giới hạn trả lỗi, không âm thầm cắt dữ liệu.
Có thể cấu hình `Reporting:MaxExportRows` từ 1 đến 1.048.500.

PDF dùng PDFsharp 6.1.1 (MIT). Trên Windows mặc định tìm Arial/Arial Bold trong thư mục font hệ thống;
trên Linux tìm DejaVu Sans hoặc Liberation Sans. Khi triển khai máy chưa có font, cài font Unicode
và cấu hình đường dẫn tệp có sẵn trên máy chủ:

```json
{
  "Reporting": {
    "MaxExportRows": 100000,
    "PdfFontRegularPath": "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "PdfFontBoldPath": "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
  }
}
```

Không thay đổi view hoặc bảng nguồn. `TinhTrang` được trả nguyên giá trị từ view:
trong định nghĩa view đang cấu hình, nhánh `IN_LATE` đứng trước `ABNORMAL`, nên một dòng vừa đi trễ
vừa về sớm hiện có thể mang `IN_LATE`. API không tính lại trạng thái hoặc loại thêm bản ghi của view.

## Kiểm thử

```powershell
dotnet build Tests/DiMuonVeSomChecks/DiMuonVeSomChecks.csproj -o bin/DiMuonVeSomChecksVerify
dotnet bin/DiMuonVeSomChecksVerify/DiMuonVeSomChecks.dll
dotnet bin/DiMuonVeSomChecksVerify/DiMuonVeSomChecks.dll --sql
```

43 checks service/GraphQL/HTTP/file đạt; 11 checks chỉ đọc trên view thật đạt.
Đã mở lại XLSX bằng openpyxl; kiểm tra Unicode PDF bằng pypdf và render PDF mẫu, PDF 5 trang bằng Poppler.
Các file mẫu dùng dữ liệu giả được tạo trong thư mục `bin/DiMuonVeSomChecksVerify/artifacts` để QA.
