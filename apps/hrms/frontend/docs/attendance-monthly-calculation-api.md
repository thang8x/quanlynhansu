# Chấm công tháng trong đối soát công

- Khi mở chức năng, gọi `danhSachKyChamCong` với tháng/năm hiện tại ở múi giờ UTC+07, `trangThai: null`, `fetchPolicy: no-cache`. Không tự tạo kỳ nếu chưa có kỳ, không chọn ngẫu nhiên khi API trả nhiều ID khác nhau.
- `useReconciliation` giữ `kyChamCongId`, `attendanceMonth`, trạng thái tải và kết quả trong Pinia để dùng xuyên suốt các bước. ID này độc lập với ID fixtures trong các bảng minh họa. Thay đổi bước không gọi lại query hoặc xóa ID. Mỗi lần mở trang tải lại kỳ; nếu sang tháng mới trước khi bấm nút, tải lại kỳ trước mutation.
- Nút bước 2 là **Chấm công tháng**. Gọi `tinhChamCongHangLoat` với ID đã tải, `maBoPhan: null` (toàn bộ bộ phận), `debug: false`, `previewOnly: false`. Không dùng mã bộ phận minh họa FO/HK/FB để ghi dữ liệu thật.
- Chặn nút khi chưa có ID, đang tải kỳ, đang chạy hoặc không có quyền sửa module `attendance`. Handler kiểm tra lại quyền. Không tự retry mutation; lỗi tải kỳ có nút tải lại.
- GraphQL nhận `kyChamCongId: Long!`. Theo adapter kỳ hiện có, ID được xác thực và đưa vào document dưới dạng literal nguyên để giữ độ chính xác; không gửi chuỗi JSON cho scalar Long của backend này.
- Hiển thị `message`, `returnCode`, sáu thống kê và các result set backend trả về. `isResults` quyết định thành công; không suy diễn ý nghĩa riêng cho mã `returnCode`.
- Các bảng và thao tác đối soát mô phỏng hiện có tiếp tục dùng fixtures. Kết quả API chấm công tháng được hiển thị riêng, không giả lập cập nhật các bảng này.

Đã kiểm tra kiểu input, query và mutation bằng introspection schema backend localhost chỉ đọc. Không chạy mutation lên dữ liệu thật khi kiểm thử.
