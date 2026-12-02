# GraphQL chấm công tháng

Gửi các operation qua `POST /graphql` với header `Authorization: Bearer <token>`.

## Tổng hợp tháng

`chamCongThang` gọi `dbo.usp_TongHopChamCongThang`. Cần quyền Admin hoặc HR. API lấy `NguoiThucHien` từ tài khoản đăng nhập.

```graphql
mutation ChamCongThang($input: ChamCongThangInput!) {
  chamCongThang(input: $input) {
    isResults
    message
    data {
      result
      msg
    }
  }
}
```

Variables cho toàn kỳ, dùng giá trị duyệt mặc định của SQL là `true`:

```json
{ "input": { "kyChamCongId": 42 } }
```

Variables cho một nhân viên:

```json
{
  "input": {
    "kyChamCongId": 42,
    "maNhanVien": "NV0001",
    "giaTriDaDuyet": "true"
  }
}
```

Có thể gửi `thang` và `nam` thay cho `kyChamCongId` khi tháng/năm xác định được đúng một kỳ. Trong trường hợp này, API tra ID kỳ trước khi gọi procedure. Nếu procedure trả mã khác 0, API trả `isResults: false` cùng mã và thông báo gốc trong `data`. Lỗi kiểm tra đầu vào có thể trả `data: null`, khi đó đọc `message`.

Nếu cần tính lại dữ liệu ngày cho toàn kỳ trước khi tổng hợp, gọi `tinhChamCongHangLoat` trước rồi gọi `chamCongThang` khi bước đầu thành công.

```graphql
mutation TinhCongNgayChoCaKy($input: TinhChamCongHangLoatInput!) {
  tinhChamCongHangLoat(input: $input) {
    isResults
    message
    data { result msg }
  }
}
```

```json
{ "input": { "kyChamCongId": 42 } }
```

## Hiển thị bảng công tháng

`bangCongThang` đọc `dbo.VwChiTietBangChamCongThang`. Có thể gọi bằng ID kỳ, hoặc lọc theo tháng/năm, bộ phận và nhân viên. Khi thiếu ID kỳ, tháng và năm chưa truyền được mặc định độc lập theo giờ Việt Nam. Kết quả trống trả `data: []`.

```graphql
query BangCongThang(
  $kyChamCongId: Long
  $thang: Int
  $nam: Int
  $maBoPhan: String
  $maNhanVien: String
) {
  bangCongThang(
    kyChamCongId: $kyChamCongId
    thang: $thang
    nam: $nam
    maBoPhan: $maBoPhan
    maNhanVien: $maNhanVien
  ) {
    isResults
    message
    data {
      id
      kyChamCongId
      nam
      thang
      tuNgay
      denNgay
      ngayChot
      nguoiChot
      ngayKhoa
      nguoiKhoa
      trangThai
      maNhanVien
      ho
      tenDem
      ten
      gioiTinh
      ngaySinh
      maBoPhan
      tenBoPhan
      maChucVu
      tenChucVu
      soNgayCongChuan
      soNgayCongThucTe
      soNgayDiMuon
      soNgayVeSom
      soPhutDiMuon
      soPhutVeSom
      soPhutQuaDem
      soNgayNghi
      soPhutTangCa
      soNgayTangCa
      soNgayNghiHuongLuong
      soNgayNghiKhongHuongLuong
      soNgayNghiChinhSach
      soNgayNghiBu
      tongSoNgayHuongLuong
    }
  }
}
```

Variables cho một kỳ hoặc một tháng:

```json
{ "kyChamCongId": 42 }
```

```json
{ "thang": 11, "nam": 2026, "maBoPhan": "01", "maNhanVien": "NV0001" }
```

Admin và HR có thể thêm `email` và `soDienThoai` vào selection set. Mẫu dùng ID JSON nằm trong giới hạn số nguyên an toàn của JavaScript. Với ID lớn hơn, dùng chuỗi chữ số đã kiểm tra giới hạn bigint để tạo literal GraphQL nguyên, như helper `exactPeriodId` ở frontend.
