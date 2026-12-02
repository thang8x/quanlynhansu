# GraphQL lịch sử và thống kê nghỉ phép

Endpoint: `POST /graphql`, JWT: `Authorization: Bearer <token>`.

| Query | Kết quả |
| --- | --- |
| `lichSuNhanVienNghiPhep(input)` | Lịch sử phân trang, lọc bộ phận/nhân viên/trạng thái/tháng/năm |
| `xemLichSuNghiPhepTheoNhanVien(maNhanVien, input)` | Lịch sử phân trang của một nhân viên bắt buộc |
| `thongKeNghiPhepCuaNhanVien(maNhanVien, input)` | Số đơn tạo mới N, đã duyệt A, hủy C có ngày bắt đầu nghỉ trong kỳ được chọn |

Admin (`0`) và HR (`3`) xem mọi bộ phận. HOD (`4`) chỉ xem bộ phận trong claim `MaBoPhan`;
cả lịch sử và thống kê đều áp dụng phạm vi này trong SQL. Vai trò khác trả `ACCESS_DENIED`,
giữ quyền đọc của API `leaveHistory` hiện có. Bộ phận/chức vụ lấy từ bản ghi nghỉ phép,
theo view được cung cấp, thay vì công việc hiện tại của nhân viên.

## Chuẩn bị view

Chạy `Sql/NhanVienNghiPhep/VwLichSuNhanVienNghiPhep.sql` trong database HRMS.
Script dùng `CREATE OR ALTER VIEW`, giữ 18 cột đã cung cấp. Các bảng tra cứu dùng `LEFT JOIN`
để giữ lịch sử khi thiếu thông tin nhân viên/bộ phận/chức vụ; bỏ JOIN người duyệt không dùng.
`NguoiDuyetDon` vẫn trả nguyên mã lưu trên đơn. Bản view ban đầu dùng `INNER JOIN` người duyệt
sẽ loại các đơn chưa có người duyệt, khiến lịch sử và thống kê đơn N thiếu dữ liệu.

Không tự chạy script khi khởi động API. Bảng `NhanVienNghiPhep` cần có các cột `MaBoPhan`,
`MaChucVu`, `NgayDuyet`, `NguoiDuyetDon` như schema mới được cung cấp.
Các API tạo đơn và query `leaveHistory` cũ giữ nguyên hành vi.

## 1. Lịch sử toàn bộ

```graphql
query LichSuNhanVienNghiPhep($input: LichSuNhanVienNghiPhepInput) {
  lichSuNhanVienNghiPhep(input: $input) {
    isResults
    message
    data {
      pageIndex pageSize totalRecords totalPages
      items {
        id maNhanVien ho tenDem ten hoTen ngaySinh
        maBoPhan tenBoPhan maChucVu tenChucVu
        ngayDangKyLichNghi tuNgay denNgay soNgayNghi lyDoNghi
        ngayDuyet nguoiDuyetDon tinhTrang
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
    "maBoPhan": "01",
    "tinhTrang": "N",
    "pageIndex": 1,
    "pageSize": 20
  }
}
```

Hai API lịch sử dùng `thang` và `nam` kiểu `int`; khi truyền input GraphQL cần cung cấp cả hai trường.
Tháng hợp lệ 1–12, năm hợp lệ 1–9999. Không có bộ lọc `tuNgay`/`denNgay` trong input lịch sử hiện tại.
Bỏ cả input hoặc truyền tháng/năm không hợp lệ giữ hành vi trả danh sách rỗng, không tự chuyển sang xem mọi ngày.
Chế độ cả năm/ngày tùy chọn ở API thống kê được mô tả riêng bên dưới.
`maNhanVien` cũng là bộ lọc tùy chọn. Mã được trim và viết hoa; chuỗi trắng không lọc.
Giới hạn mã: nhân viên 6 ký tự, bộ phận 2 ký tự, trạng thái N/A/C.
`pageIndex` bắt đầu 1, `pageSize` mặc định 20, tối đa 200. Sắp xếp `NgayDangKyLichNghi DESC, Id DESC`.
Trang vượt tổng số trang trả `items: []` và vẫn giữ `totalRecords`/`totalPages`.

SQL lịch sử lọc các đơn có `TuNgay >= đầu tháng` và `TuNgay < đầu tháng kế tiếp`.
Count và danh sách được lấy trong một command với hai result set.
Cả ba API đều tính kỳ theo **ngày bắt đầu nghỉ phép (`TuNgay`)**.
Ví dụ đơn từ 30/09 đến 02/10 thuộc tháng 9, không xuất hiện trong lịch sử/thống kê tháng 10.
Không lọc theo ngày tạo/ngày duyệt. `soNgayNghi` giữ nguyên số của cả đơn.

## 2. Lịch sử theo nhân viên

```graphql
query {
  xemLichSuNghiPhepTheoNhanVien(
    maNhanVien: "000001"
    input: { thang: 10, nam: 2026, pageIndex: 1, pageSize: 20 }
  ) {
    isResults message
    data {
      pageIndex pageSize totalRecords totalPages
      items { id maNhanVien hoTen tuNgay denNgay soNgayNghi lyDoNghi tinhTrang ngayDuyet nguoiDuyetDon }
    }
  }
}
```

`maNhanVien` bắt buộc, không được rỗng. Nếu đồng thời truyền `input.maNhanVien`, hai mã phải giống nhau
sau chuẩn hóa. Các bộ lọc còn lại và quyền truy cập giống query 1.

## 3. Thống kê theo nhân viên

```graphql
query ThongKe($maNhanVien: String!, $input: ThongKeNghiPhepInput) {
  thongKeNghiPhepCuaNhanVien(maNhanVien: $maNhanVien, input: $input) {
    isResults message
    data {
      maNhanVien mode tuNgay denNgay
      donDuocTao donDuocDuyet donHuy
    }
  }
}
```

Ví dụ variables cho từng chế độ:

| Mode | Variables |
| --- | --- |
| Tháng, tự suy ra mode | `{"maNhanVien":"000001","input":{"thang":10,"nam":2026}}` |
| Cả năm, tự suy ra mode | `{"maNhanVien":"000001","input":{"nam":2026}}` |
| Ngày hiện tại | `{"maNhanVien":"000001"}` |
| Ngày cụ thể | `{"maNhanVien":"000001","input":{"mode":"NGAY","ngay":"2026-10-29"}}` |
| Khoảng ngày | `{"maNhanVien":"000001","input":{"mode":"KHOANG_THOI_GIAN","tuNgay":"2026-10-01","denNgay":"2026-10-31"}}` |
| Tuần hiện tại | `{"maNhanVien":"000001","input":{"mode":"TUAN"}}` |
| Tuần chứa ngày | `{"maNhanVien":"000001","input":{"mode":"TUAN","ngay":"2026-10-29"}}` |
| Tháng hiện tại | `{"maNhanVien":"000001","input":{"mode":"THANG"}}` |
| Tháng cụ thể | `{"maNhanVien":"000001","input":{"mode":"THANG","thang":2,"nam":2024}}` |
| Năm hiện tại | `{"maNhanVien":"000001","input":{"mode":"NAM"}}` |
| Năm cụ thể | `{"maNhanVien":"000001","input":{"mode":"NAM","nam":2025}}` |

- Không cần truyền `mode` khi dùng `thang`/`nam`: có `thang` suy ra `THANG`, chỉ có `nam` suy ra `NAM`.
  `mode` trong kết quả phản ánh chế độ thực tế. Không truyền bộ lọc vẫn mặc định `NGAY`, ngày hiện tại theo `Asia/Ho_Chi_Minh`.
- `NGAY` cũng chấp nhận cặp `tuNgay`/`denNgay`, giống `KHOANG_THOI_GIAN`.
- Tuần từ thứ Hai đến Chủ nhật, có thể vắt tháng/năm.
- Tháng/năm bỏ trống mặc định độc lập theo ngày hiện tại. Tháng đủ 28/29/30/31 ngày.
- Đếm **số đơn**, mỗi đơn một lần khi ngày bắt đầu nghỉ nằm trong kỳ chọn.
  Đơn bắt đầu trước kỳ không được tính dù ngày kết thúc nằm trong kỳ; đơn bắt đầu trong kỳ vẫn tính dù kết thúc ở kỳ sau.
- `donDuocTao`: trạng thái hiện tại N; `donDuocDuyet`: A; `donHuy`: C.
  `donDuocTao` là số đơn đang tạo mới, không phải tổng tất cả đơn từng được tạo.
  Không dựng lại trạng thái đơn tại một thời điểm quá khứ.
- Không có dữ liệu trả thành công với ba số 0. Trạng thái khác N/A/C không vào ba bộ đếm.
- `donNghiPhepNam`/`donNghiPhepThuong` để phase sau theo yêu cầu, chưa thêm vào schema.
- Ngày lọc từ 1753-01-01 đến 9998-12-31; `tuNgay <= denNgay`.
  Không kết hợp tham số mâu thuẫn, ví dụ `mode: TUAN` kèm `tuNgay`/`denNgay`.

## Lỗi và kiểm thử

Validation/nghiệp vụ: `isResults: false`, `data: null`, `message`:

- `INVALID_INPUT`: mã lọc, trạng thái, trang hoặc mode không hợp lệ.
- `INVALID_DATE_RANGE`: ngày không hợp lệ, đảo đầu/cuối hoặc tham số ngày mâu thuẫn.
- `ACCESS_DENIED`: vai trò không được phép hoặc HOD yêu cầu bộ phận khác/thiếu claim bộ phận.
- `INTERNAL_ERROR`: lỗi ngoài dự kiến; chi tiết chỉ ghi log máy chủ.

Chưa đăng nhập: GraphQL `[Authorize]` từ chối trước resolver.

```powershell
dotnet build Tests/NhanVienNghiPhepQueryChecks/NhanVienNghiPhepQueryChecks.csproj -o bin/NhanVienNghiPhepQueryChecksVerify
dotnet bin/NhanVienNghiPhepQueryChecksVerify/NhanVienNghiPhepQueryChecks.dll
```

Checks dùng dữ liệu giả kiểm tra phân trang, quyền Admin/HR/HOD, ngày hiện tại Việt Nam,
ngày nhuận, tuần vắt tháng/năm, khoảng ngày bao gồm ngày cuối, SQL có tham số,
ánh xạ đủ cột/NULL và thực thi ba query GraphQL có/không xác thực.
Chưa chạy script view hoặc kiểm thử trên SQL Server thực tế.

Kết quả kiểm tra trong workspace:

- 117 checks của `NhanVienNghiPhepQueryChecks` đạt sau khi bổ sung lọc tháng/năm theo ngày bắt đầu nghỉ;
  gồm GraphQL không truyền mode, tháng nhuận, tháng 12 sang năm mới và cả năm.
- Lần kiểm tra trước: 19 checks `--leave-history-checks` của API lịch sử cũ đạt.
- Đã cập nhật phần khởi tạo repository của các test cũ để truyền `IAdoNetExecute`
  theo constructor hiện tại, không đổi hành vi production của module Xếp ca.
- Bộ `--leave-checks` hiện dừng ở assert `second update conflict rolls back`:
  luồng tạo đơn cũ chưa kiểm tra số dòng trả về của `UpdateLeaveScheduleAsync`.
  Chưa sửa luồng mutation này trong phạm vi bổ sung ba query đọc dữ liệu.
