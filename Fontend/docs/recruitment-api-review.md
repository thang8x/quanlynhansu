# Tuyển dụng — đối chiếu phase 1 ngày 28/11/2026

Đối chiếu với DDL `dbo.TiepNhanNhanSu` được cung cấp. Schema kiểm thử `recruitment-schema.graphql` được xuất từ backend bằng `Tests/TuyenDungChecks`, gồm các operation tuyển dụng, danh mục và mutation nhân viên cần thiết. Đây là schema phục vụ kiểm thử tích hợp, không phải toàn bộ API.

Ngày tiếp nhận hồ sơ và ngày tiếp nhận là hai trường riêng. Thêm ngày sinh nullable, ghi chú tối đa 255 ký tự; bổ sung ghi CCCD/ngày cấp/nơi cấp khi sửa. Audit được server tự ghi. MaNhanVien cấp qua xác nhận nhận việc. TrangThai và TiepNhan chỉ thay đổi qua workflow.

Năm trường duyệt HodApprovedDate/HodApprovedBy/HrApprovedDate/HrApprovedBy/OwnerSignedDate vẫn trong kiểu dữ liệu đọc, không có control hoặc payload chỉnh sửa; dành cho phase 2.

Database giữ trạng thái 1–5 theo CHECK constraint. Bước Đã tạo hồ sơ nhân viên trên UI (mã hiển thị 6) được xác định từ cờ daTaoHoSoNhanVien, không ghi mã 6 vào bảng. Nguồn tạo nhân viên loại các hồ sơ đã có nhân viên. Timeline thể hiện tiến trình và nhánh kết thúc, chỉ dùng các ngày thực có trong bảng; chưa có bảng lịch sử chuyển trạng thái.

Luồng nhận việc: xác nhận ngày → cấp mã/lưu trạng thái 5 → mở form nhân viên với tuyenDungId → người dùng bổ sung các trường còn thiếu → mutation taoNhanVienTuTuyenDung tạo nhân viên/công việc/lịch sử trong một transaction. Không tự gán địa chỉ hay mã danh mục giả. Có thể mở lại form qua nút Tạo hồ sơ nhân viên nếu chưa hoàn tất.

Kiểm thử frontend gồm mapping/payload, validation, timeline, GraphQL documents trên SDL xuất từ backend và form tạo nhân viên. Các ngày gửi có offset +07:00; Long được kiểm tra trong phạm vi số nguyên an toàn JavaScript. Cần triển khai backend và frontend cùng phiên bản vì GraphQL bổ sung trường mới.

Chưa chạy mutation trên SQL Server thật hoặc xác nhận giao diện bằng trình duyệt; công cụ trình duyệt bị timeout trong phiên này.
