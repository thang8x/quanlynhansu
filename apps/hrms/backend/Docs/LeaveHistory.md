# API LeaveHistory

Query GraphQL trả danh sách hồ sơ nghỉ phép theo bộ phận, kèm tên nhân viên và loại phép. Mỗi dòng là một hồ sơ; sắp theo bộ phận, thời điểm bắt đầu nghỉ giảm dần và ID giảm dần.

```graphql
query {
  leaveHistory(
    tuNgay: "2026-09-01T00:00:00+07:00"
    denNgay: "2026-10-01T00:00:00+07:00"
    maBoPhan: "01"
  ) {
    isResults
    message
    data {
      id maNhanVien hoTen maBoPhan tenBoPhan
      ngayDangKyLichNghi tuNgay denNgay lyDoNghi
      loaiNghiPhep tenLoaiNghi soNgayNghi tinhTrang
      createdBy createdAt
    }
  }
}
```

- `tuNgay`, `denNgay`: bắt buộc, khoảng nửa mở [tuNgay, denNgay), tối đa 366 ngày. Lấy hồ sơ có khoảng nghỉ giao với khoảng lọc, kể cả bắt đầu trước tuNgay. Thời gian chuẩn hóa về Asia/Ho_Chi_Minh; client nên gửi offset +07:00.
- `maBoPhan`: tùy chọn, tối đa 2 ký tự. Admin (0)/HR (3) bỏ trống để xem tất cả bộ phận. HOD (4) bỏ trống sẽ tự lọc theo MaBoPhan trên JWT; yêu cầu bộ phận khác trả ACCESS_DENIED.
- `maNhanVien`: tùy chọn, tối đa 6 ký tự; áp dụng đồng thời với bộ lọc bộ phận.
- Yêu cầu đăng nhập; vai trò khác bị từ chối. Không có dữ liệu trả isResults=true, data=[].

Bộ phận lấy từ công việc hiện hành (NhanVienCongViec.IsActive=1). Nếu có nhiều công việc hiện hành, chọn dòng có Id lớn nhất để tránh nhân đôi hồ sơ. Đây là bộ phận hiện tại, vì NhanVienNghiPhep chưa lưu bộ phận tại thời điểm nghỉ. Hồ sơ không có công việc hiện hành có bộ phận null, chỉ xuất hiện khi Admin/HR xem tất cả bộ phận. Không loại lịch sử của nhân viên đã nghỉ việc hoặc loại phép đã ngừng hoạt động.

SoNgayNghi là tổng ngày phép đã lưu của cả hồ sơ, không tính lại theo phần giao với khoảng lọc. Trả tất cả trạng thái đã lưu. Không lọc IsLocked.

Lỗi tái sử dụng constants: NghiPhepConstants.AccessDenied, NghiPhepConstants.InvalidDateRange, ErrorMessagesCode.XepCa.InvalidInput, ErrorMessagesCode.XepCa.InternalError.

SQL chỉ SELECT có tham số. Không thay đổi dữ liệu/schema. Kiểm thử: `dotnet run --project Tests/XepCaChecks -- --leave-history-checks`.
