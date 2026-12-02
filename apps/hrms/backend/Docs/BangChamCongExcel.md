# API xuất Excel bảng chấm công

`GET /api/bang-cham-cong/export-excel?thang=10&nam=2026`

Yêu cầu JWT: `Authorization: Bearer <token>`.

| Tham số query | Bắt buộc | Ý nghĩa |
| --- | --- | --- |
| `thang` | Có | 1–12 |
| `nam` | Có | 1–9999 |
| `maBoPhan` | Không | Mã bộ phận, tối đa 2 ký tự |
| `maNhanVien` | Không | Mã nhân viên, tối đa 6 ký tự |

Mã được trim và viết hoa. Chuỗi trắng nghĩa là không lọc. Ví dụ:

```http
GET /api/bang-cham-cong/export-excel?thang=10&nam=2026&maBoPhan=01
Authorization: Bearer <token>
```

Thành công trả HTTP 200, nội dung nhị phân XLSX, `Content-Disposition: attachment`,
tên file `BangChamCong_2026_10.xlsx` và MIME type
`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

## Bố cục

- Ahoy Hoi An Resort Boutique; BẢNG CHẤM CÔNG THÁNG … NĂM ….
- STT, Họ và tên, Bộ phận; nhóm Tháng gồm các cột 1 đến ngày cuối tháng (28/29/30/31).
- AL, DO, PH, CL, Số ngày nghỉ, Số ngày nghỉ hưởng lương, Tăng ca ngày thường,
  Tăng ca ngày lễ, Tổng công hưởng lương.
- Hội An, ngày … tháng … năm …; Giám đốc; Người lập bảng; chú thích AL/DO/PH/CL.
- Mỗi nhân viên một dòng, sắp xếp theo bộ phận rồi mã nhân viên. Nhân viên có nhiều bộ phận:
  ô bộ phận liệt kê các bộ phận xuất hiện trong dữ liệu.
- Ô ngày ưu tiên `HienThiCa`, sau đó `KyHieuCa`; nếu cả hai trống thì lấy AL/DO/PH từ các chỉ tiêu nghỉ > 0.
  Nhiều ký hiệu ca khác nhau trong một ngày xuống dòng cùng ô. Ngày thiếu dữ liệu để trống.
- Tô xám ô ngày và tiêu đề ngày khi là Chủ nhật hoặc nằm trong đoạn `NgayLe.TuNgay`–`DenNgay`
  (bao gồm hai đầu), chỉ lấy `TrangThai = 1`. Truy vấn theo khoảng ngày giao tháng,
  hỗ trợ lễ vắt tháng/năm, không giới hạn theo `NgayLe.Nam` hoặc `LoaiNgayLe`.
- Freeze 3 cột đầu và 6 dòng đầu; in A3 ngang, vừa một trang theo chiều rộng,
  lặp hai dòng tiêu đề trên các trang. Ngày lập lấy ngày chạy API theo giờ Việt Nam.

## Cách tính đã thống nhất

Tất cả số liệu lấy từ `dbo.VwBangTongHopNgay`, lọc `Thang`, `Nam`, bộ phận/nhân viên tương ứng,
không giới hạn TOP (1000). Không dùng `VwBangCongThang`.

| Cột | Cách tính theo từng nhân viên |
| --- | --- |
| AL | SUM(NgayNghiPhep) |
| DO | SUM(NgayNghiKhongHuongLuong) |
| PH | SUM(NghiLe) |
| CL | 0, phát triển sau |
| Số ngày nghỉ | SUM(NgayNghiHuongLuong) + SUM(NgayNghiKhongHuongLuong) |
| Số ngày nghỉ hưởng lương | SUM(NgayNghiHuongLuong), đã bao gồm AL và PH |
| Tăng ca ngày thường | SUM(OTNgayThuong), giữ nguyên đơn vị của view |
| Tăng ca ngày lễ | SUM(OTNgayLe), giữ nguyên đơn vị của view |
| Tổng công hưởng lương | SUM(SoGioLamViec) / 8 + SUM(NgayNghiHuongLuong) |

Không cộng lại AL/PH hoặc OT vào tổng công hưởng lương. Các chỉ tiêu cộng từng dòng view,
kể cả nhiều ca cùng ngày; view cần phân bổ chỉ tiêu nghỉ trên các dòng đúng nghiệp vụ,
không lặp lại cùng một chỉ tiêu nghỉ của ngày trên mỗi ca.
Giờ làm việc NULL được tính 0 trong tổng; các chỉ tiêu decimal NULL theo DTO hiện tại mặc định 0.
Giữ số lẻ trong dữ liệu Excel, hiển thị tối đa 2 chữ số thập phân.
Văn bản từ database luôn là chuỗi Excel, không thực thi như công thức.

Mẫu 1–ngày cuối tháng dành cho tháng dương lịch. Nếu kỳ công trả ngày chấm công ngoài tháng,
API trả HTTP 400 `BANG_CHAM_CONG_NON_CALENDAR_PERIOD` để tránh xuất bảng thiếu ngày hoặc sai tổng.
Không có dữ liệu vẫn trả file đầy đủ tiêu đề, cột ngày, ký tên và chú thích.

## Frontend tải file

```javascript
const query = new URLSearchParams({ thang: '10', nam: '2026', maBoPhan: '01' });
const response = await fetch(`/api/bang-cham-cong/export-excel?${query}`, {
  headers: { Authorization: `Bearer ${token}` }
});
if (!response.ok) throw new Error(`Xuất Excel thất bại: ${response.status}`);
const url = URL.createObjectURL(await response.blob());
const a = document.createElement('a');
a.href = url;
a.download = 'BangChamCong_2026_10.xlsx';
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 1000);
```

## Lỗi và kiểm tra

- 400 `INVALID_INPUT`: tháng/năm/mã lọc không hợp lệ; thiếu tháng/năm.
- 400 `BANG_CHAM_CONG_NON_CALENDAR_PERIOD`: kỳ công có ngày ngoài tháng dương lịch.
- 401: thiếu/sai JWT hoặc danh tính người dùng không hợp lệ.
- 500 `INTERNAL_ERROR`: chi tiết lỗi chỉ ghi log máy chủ.

```powershell
dotnet run --project Tests/BangChamCongExcelChecks/BangChamCongExcelChecks.csproj
```

Checks xác minh XLSX, tháng nhuận/28/30/31 ngày, nhiều ca/ngày, tổng ngày/OT/công,
lễ vắt tháng, lễ ngừng áp dụng, Chủ nhật, ngày lập giờ Việt Nam, dữ liệu rỗng,
SQL parameter và HTTP thực tế có/không xác thực, download headers, validation, lỗi database.
Dùng dữ liệu giả, chưa thay thế kiểm thử tích hợp với SQL Server thực tế.

Có thể truyền đường dẫn file mẫu làm đối số để xem dữ liệu giả:

```powershell
dotnet run --project Tests/BangChamCongExcelChecks/BangChamCongExcelChecks.csproj -- App_Data/BangChamCong_Mau.xlsx
```
