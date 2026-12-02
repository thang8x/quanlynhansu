# Kinh nghiệm, quan hệ và quá trình đào tạo nhân viên

- Các route thêm, sửa, xem hồ sơ dùng `EmployeeCreateView` và `EmployeeProfileForm`. Ba tab mới dùng `EmployeeHistoryPanel`, bảng có cuộn ngang và hộp thoại thêm/sửa/xóa dòng. Xem hồ sơ chỉ hiển thị dữ liệu.
- Mở route sửa hoặc xem gọi ngay thông tin nhân viên và cả ba query `danhSachNhanVienKinhNghiem`, `danhSachNhanVienQuanHe`, `danhSachNhanVienQuaTrinhDaoTao` với cùng `maNhanVien`, `fetchPolicy: no-cache`. Lỗi tải bất kỳ danh sách nào chặn mở form để tránh lưu dữ liệu thiếu.
- Lưu gửi toàn bộ ba mảng vào input của `themNhanVien` / `suaNhanVien`; xóa hết dòng gửi `[]`. Các trường trả về `id`, `maNhanVien`, `tuoi` không thuộc input từng dòng và được loại trước khi gửi.
- Schema localhost xác nhận `loaiHinhLamViec` là **String!** (`"1"` Chính quy, `"2"` Thời vụ, `"3"` Cộng tác viên); `loaiQuanHe` và `mucDaoTao` là **String!**; `hoTen` quan hệ là **String!**; `sinhNam` là **Int**; `daMat`, `nguoiPhuThuoc` là **Boolean!**.
- Quan hệ: M Mẹ, B Ba, C Con (cái), O Khác. Đào tạo: C Chính quy, N Ngắn hạn, L Dài hạn.
- Các trường tháng năm là **String**. Form dùng `YYYY-MM`, hiển thị bảng `MM/YYYY`, gửi `YYYY-MM`; hỗ trợ đọc chuỗi `MM/YYYY` hoặc ngày ISO từ API. Tháng kết thúc không được trước tháng bắt đầu. Năm sinh là số nguyên dương không vượt năm hiện tại.
- Thay đổi mảng được giữ khi chuyển tab và tham gia kiểm tra thay đổi chưa lưu. Chỉ nút Lưu hồ sơ mới gọi mutation; Áp dụng trong hộp thoại chỉ cập nhật bảng trong form.

Đã đối chiếu toàn bộ document GraphQL nhân viên với schema backend qua introspection chỉ đọc. Không chạy mutation ghi dữ liệu thật trong quá trình kiểm tra.
