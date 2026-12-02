# Tra ca làm việc cho đơn nghỉ phép

`POST /graphql`, JWT qua `Authorization: Bearer <token>`.

```graphql
query CaLamViecDonNghiPhep($maNhanVien: String!, $ngay: Date!) {
  caLamViecDonNghiPhep(maNhanVien: $maNhanVien, ngay: $ngay) {
    isResults
    message
    data {
      maCa
      gioBatDau
      gioKetThuc
      quaDem
    }
  }
}
```

Variables:

```json
{ "maNhanVien": "000001", "ngay": "2026-10-30" }
```

`ngay` là phần ngày của `TuNgay` trên đơn nghỉ phép theo lịch bệnh viện.
Frontend lấy ngày đang chọn trên đơn, gửi `YYYY-MM-DD`; không chuyển sang UTC làm lệch ngày.
Server tìm `PhanCongCa.MaNhanVien = maNhanVien` và **`PhanCongCa.NgayLamViec = ngay`**,
loại phân công đã hủy (`TrangThai='5'`). Ca qua đêm vẫn được tìm theo `NgayLamViec` của ca đó.

Ví dụ response:

```json
{
  "data": {
    "caLamViecDonNghiPhep": {
      "isResults": true,
      "message": "",
      "data": {
        "maCa": "M6",
        "gioBatDau": "06:00:00",
        "gioKetThuc": "12:00:00",
        "quaDem": false
      }
    }
  }
}
```

| Trường | Nguồn / kiểu trả về |
| --- | --- |
| `maCa` | `PhanCongCa.MaCa`, String |
| `gioBatDau` | `CaLamViec.GioBatDau`, String `HH:mm:ss`, nullable |
| `gioKetThuc` | `CaLamViec.GioKetThuc`, String `HH:mm:ss`, nullable |
| `quaDem` | `CaLamViec.QuaNgay`, Boolean nullable |

Giờ lấy từ danh mục ca, kể cả khi giờ trong phân công đã điều chỉnh bởi nghỉ phép.
Không có phân công trả thành công với `data: null`.
Dùng `LEFT JOIN` để giữ mã ca quy ước `00000` khi chưa có trong danh mục:
trường hợp này `maCa='00000'`, ba trường còn lại `null`.
Không lọc `CaLamViec.IsActive`, để vẫn xem được danh mục của ca đã phân công trước đây.
Nếu có nhiều phân công hiện hành cùng nhân viên/ngày, trả `MULTIPLE_SHIFTS_UNSUPPORTED`.

Người đã đăng nhập được tra ca của chính mình theo claim `MaNhanVien`.
Admin (`0`) và HR (`3`) được tra mọi nhân viên; HOD (`4`) được tra nhân viên khác trong bộ phận,
lọc `PhanCongCa.MaBoPhan` theo claim `MaBoPhan` ngay trong SQL.
HOD tra ngoài phạm vi trả `data:null`; các vai trò khác tra nhân viên khác trả `ACCESS_DENIED`.
Mã nhân viên bắt buộc, tối đa 6 ký tự; ngày từ 1753-01-01 đến 9998-12-31.
Các lỗi trả `isResults:false`, `data:null`, `message` là mã lỗi:
`INVALID_INPUT`, `INVALID_DATE_RANGE`, `ACCESS_DENIED`, `MULTIPLE_SHIFTS_UNSUPPORTED`, `INTERNAL_ERROR`.

Query dùng một lần đọc SQL, tham số có kiểu `char(6)` và `date`;
so sánh trực tiếp `NgayLamViec` để sử dụng index nhân viên/ngày hiện có.

Kiểm thử:

```powershell
dotnet build Tests/LeaveApprovalChecks/LeaveApprovalChecks.csproj -o bin/LeaveApprovalChecksVerify
dotnet bin/LeaveApprovalChecksVerify/LeaveApprovalChecks.dll --shift-query
dotnet bin/LeaveApprovalChecksVerify/LeaveApprovalChecks.dll --sql
```

22 kiểm tra service/GraphQL đạt; bộ SQL dùng fixture tempdb đạt 17 kiểm tra,
gồm 6 kiểm tra truy vấn ca và 11 kiểm tra duyệt đơn trước đó.
