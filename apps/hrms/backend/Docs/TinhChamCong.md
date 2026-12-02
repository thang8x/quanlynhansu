# API tính chấm công

Gửi qua `POST /graphql`, header `Authorization: Bearer <token>`. Cần quyền Admin hoặc HR.

- `tinhChamCongNgayTheoNhanVien` gọi `dbo.usp_ChamCongNgay` với ID kỳ và ngày. Tính cho toàn bộ nhân viên của ngày đó.
- `tinhChamCongHangLoat` gọi `dbo.usp_ChamCongThang` với ID kỳ để tính dữ liệu công ngày cho cả kỳ. Procedure lưu theo ngày.
- `chamCongThang` gọi `dbo.usp_TongHopChamCongThang` để ghi số liệu tổng hợp tháng. Xem [các operation và variables mẫu](BangCongThang.md).

```graphql
mutation TinhCongNgay($input: TinhChamCongNgayInput!) {
  tinhChamCongNgayTheoNhanVien(input: $input) {
    isResults
    message
    data { result msg }
  }
}
```

```json
{ "input": { "kyChamCongId": 42, "ngayChamCong": "2026-11-14" } }
```

`data.result` và `data.msg` là hai output của SQL. `isResults` là `true` khi mã bằng 0. Lỗi nghiệp vụ của procedure vẫn có `data` chứa mã và thông báo SQL. Khi `data` là `null`, đọc `message`.

Thao tác tính ngày và tính công ngày cho cả kỳ không nhận bộ lọc nhân viên hoặc bộ phận tương ứng. API từ chối yêu cầu chạy thử, debug và ghi đè dung sai vì procedure ngày không có các tham số này.
