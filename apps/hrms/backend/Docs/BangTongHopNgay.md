# API bảng tổng hợp ngày

Endpoint: `POST /graphql`. Yêu cầu JWT: `Authorization: Bearer <token>`.
Query `bangTongHopNgay` đọc đủ 30 cột từ `dbo.VwBangTongHopNgay` trong database được cấu hình.
API tải Excel: xem [BangChamCongExcel.md](BangChamCongExcel.md).

| Tham số | Kiểu GraphQL | Ý nghĩa |
| --- | --- | --- |
| `thang` | `Int` | Mặc định tháng hiện tại theo giờ Việt Nam; từ 1 đến 12 |
| `nam` | `Int` | Mặc định năm hiện tại theo giờ Việt Nam; từ 1 đến 9999 |
| `maBoPhan` | `String` | Tùy chọn, mã bộ phận tối đa 2 ký tự |
| `maNhanVien` | `String` | Tùy chọn, mã nhân viên tối đa 6 ký tự |

Tháng/năm bỏ trống hoặc null được mặc định độc lập. Bộ phận/nhân viên bỏ trống, null hoặc chuỗi trắng
nghĩa là không lọc trường đó. Mã được trim và chuyển thành chữ hoa. Truyền tháng và năm để xem kỳ trước.
Lọc theo `Thang`/`Nam` của kỳ công; giữ nguyên `TuNgay`/`DenNgay` từ view cho kỳ công vắt qua hai tháng.

```graphql
query BangTongHopNgay($thang: Int, $nam: Int, $maBoPhan: String, $maNhanVien: String) {
  bangTongHopNgay(thang: $thang, nam: $nam, maBoPhan: $maBoPhan, maNhanVien: $maNhanVien) {
    isResults
    message
    data {
      thang nam tuNgay denNgay ngayChot trangThai
      maNhanVien ho tenDem ten maBoPhan tenBoPhan
      maCa kyHieuCa ngayChamCong gioVao gioRa
      soPhutLamViec soGioLamViec maLoaiNghiPhep laNgayLe
      hienThiCa danhGiaNgayCong trangThaiCong
      ngayNghiPhep ngayNghiHuongLuong nghiLe ngayNghiKhongHuongLuong otNgayLe otNgayThuong
    }
  }
}
```

Variables xem tháng hiện tại, tất cả bộ phận/nhân viên: `{}`.
Variables xem kỳ trước của một nhân viên:

```json
{ "thang": 9, "nam": 2026, "maBoPhan": "01", "maNhanVien": "000001" }
```

`gioVao`/`gioRa` là `String` nullable, SQL chuyển sang style 126:
nguồn datetime trả dạng `2026-10-28T22:00:00`, nguồn time trả dạng `22:00:00` (có thể có phần lẻ giây).
Giữ phần ngày của datetime để thể hiện ca qua đêm. Không tự gán múi giờ hoặc ngày cho nguồn chỉ có time.
`soPhutLamViec`/`soGioLamViec` dùng decimal giữ phần lẻ; `laNgayLe` là Boolean nullable.
Các cột NULL giữ nguyên; không suy diễn NULL thành 0 hoặc thiếu log thành nghỉ phép.
Mỗi dòng của view được giữ nguyên, bao gồm nhiều ca của cùng nhân viên trong một ngày.
Không giới hạn TOP (1000). Sắp xếp theo bộ phận, nhân viên, ngày chấm công và ca/giờ.

Không có dữ liệu: `isResults: true`, `data: []`.
Sai bộ lọc: `isResults: false`, `message: "INVALID_INPUT"`, `data: null`.
Lỗi database: `message: "INTERNAL_ERROR"`; chi tiết lỗi chỉ ghi log máy chủ.

Chạy kiểm tra:

```powershell
dotnet run --project Tests/BangTongHopNgayChecks/BangTongHopNgayChecks.csproj
```

Các checks dùng dữ liệu giả để kiểm tra mặc định kỳ công, bộ lọc, SQL parameter, ánh xạ,
NULL, ca qua đêm, số giờ lẻ và thực thi GraphQL có/không xác thực.
Chưa thay thế kiểm tra view và kiểu dữ liệu trên SQL Server thực tế.
