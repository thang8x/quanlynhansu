# Trường thời gian của phân công ca

`PhanCongCa` dùng hai cột `ThoiGianBatDau`, `ThoiGianKetThuc` chứa cả ngày và giờ, thay cho `NgayBatDau`, `GioBatDau`, `NgayKetThuc`, `GioKetThuc`.

Các query lịch theo khoảng ngày, tuần, tháng và kết quả tạo/cập nhật phân công trả về `thoiGianBatDau`, `thoiGianKetThuc` (GraphQL `DateTime`). `quaNgay` được tính bằng phần ngày của hai timestamp.

Trong `createPhanCongHangLoat`, mỗi phần tử `danhSachPhanCong` dùng hai trường mới:

```graphql
{
  ngayLamViec: "2026-10-13T00:00:00Z"
  maNhanVien: "000001"
  maCa: "LT3"
  thoiGianBatDau: "2026-10-13T22:00:00Z"
  thoiGianKetThuc: "2026-10-14T06:00:00Z"
  trangThai: "2"
  nguonPhanCong: "1"
}
```

Thời gian kết thúc không được trước thời gian bắt đầu; timestamp của từng dòng có độ chính xác đến giây. Khoảng thời gian bằng nhau vẫn được phép để biểu diễn ca không có giờ làm.

Input tạo/cập nhật một ca và tạo hàng loạt theo khoảng ngày vẫn nhận `gioBatDau`, `gioKetThuc`. Server ghép giờ với từng ngày làm việc, cộng một ngày khi giờ kết thúc nhỏ hơn giờ bắt đầu. Áp dụng mẫu và tạo lịch hành chính lấy giờ từ `CaLamViec`, dùng `QuaNgay` để xác định ngày kết thúc. Danh mục `CaLamViec` vẫn giữ các trường giờ của ca.

Duyệt đổi ca hoán đổi hai timestamp đã chụp của lịch. Nghỉ phép cả ca đặt cả hai timestamp về đầu ngày làm việc; nghỉ một phần ca lưu timestamp của khoảng thời gian còn làm việc.

Frontend cần thay bốn trường cũ trong selection của lịch và input `danhSachPhanCong` bằng hai trường mới. Schema đầy đủ nằm trong `Docs/XepCa.graphql`.
