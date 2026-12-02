# Cơ sở dữ liệu dự toán lương trình Owner

Dự toán là hồ sơ xin duyệt quỹ cho tháng mục tiêu, thường được lập trước tháng đó. Hồ sơ có khóa theo `Nam`, `Thang` và `PhienBan`. Khi tạo dự toán, HR có thể nhập kế hoạch ngay cả khi tháng tới chưa có `KyChamCong` hay `KyLuong`. Sau khi có bảng lương thực tế, báo cáo ghép theo năm, tháng và loại tiền. Nếu chưa có kết quả thực tế đã khóa, báo cáo hiển thị trạng thái chờ số liệu.

Thiết kế giai đoạn đầu dùng một đơn vị vận hành và một bản dự toán được duyệt làm căn cứ cho mỗi tháng. Dự toán lưu số liệu tổng hợp theo bộ phận, phù hợp với báo cáo trình Owner. Nếu cần lập chi tiết từng người sau này, có thể bổ sung bảng chi tiết nguồn và tổng hợp vào cùng cấu trúc. Script hiện dùng cột dữ liệu thông thường và tham chiếu quan hệ.

## Cấu trúc đề xuất

- `DuToanLuong` lưu tháng mục tiêu, phiên bản, tiền tệ, trạng thái, ghi chú, người lập và thời điểm lập. Chỉ một bản được xử lý và một bản đang được duyệt làm căn cứ trong mỗi tháng. Hai bản có thể cùng tồn tại khi HR trình phương án thay thế.
- `DuToanLuongBoPhan` lưu số nhân sự dự kiến và ghi chú theo bộ phận. Mỗi bộ phận xuất hiện một lần trong một phiên bản. Nhập số nhân sự theo bộ phận chính để tránh đếm trùng người luân chuyển trong tháng. Khoản dùng chung có thể nằm ở một dòng toàn đơn vị với `MaBoPhan = NULL` và số nhân sự bằng 0.
- `DuToanLuongKhoan` lưu mã, tên, nhóm, số tiền và căn cứ cho mỗi khoản trong phạm vi bộ phận. Mỗi mã khoản xuất hiện một lần trong phạm vi đó. Backend có thể đọc các hợp đồng có hiệu lực trong tháng, bảng lương gần nhất và kế hoạch nhân sự để gợi ý số tiền, rồi lưu số dự toán đã chọn. Các tham chiếu đến bảng lương và hợp đồng chỉ cần trong căn cứ ở phase này.
- `NhatKyDuToanLuong` ghi người thực hiện, thời điểm, thao tác và nội dung khi trình, trả lại, duyệt hoặc thay bản đã duyệt. Khi Owner trả lại, lý do là bắt buộc.

```mermaid
erDiagram
    DU_TOAN_LUONG ||--o{ DU_TOAN_LUONG_BO_PHAN : "phạm vi"
    BO_PHAN o|--o{ DU_TOAN_LUONG_BO_PHAN : "bộ phận"
    DU_TOAN_LUONG_BO_PHAN ||--o{ DU_TOAN_LUONG_KHOAN : "các khoản dự toán"
    DU_TOAN_LUONG ||--o{ NHAT_KY_DU_TOAN_LUONG : "hồ sơ duyệt"
    NHAN_VIEN ||--o{ NHAN_VIEN_HE_SO_SERVICE_CHARGE : "hệ số theo tháng"
    NHAN_VIEN_HE_SO_SERVICE_CHARGE ||--o{ DU_TOAN_SERVICE_CHARGE_NHAN_VIEN : "hệ số được dùng"
    DU_TOAN_LUONG_KHOAN ||--o{ DU_TOAN_SERVICE_CHARGE_NHAN_VIEN : "chi tiết phân bổ"
```

## Hệ số và dự toán Service Charge theo nhân viên

- `NhanVienHeSoServiceCharge` lưu hệ số riêng cho từng nhân viên. `TuThang` là ngày đầu tháng. Mỗi người có tối đa một hệ số bắt đầu trong cùng tháng. Khi tính, backend chọn dòng có `TuThang` gần nhất và không sau tháng mục tiêu. Hệ số `0` thể hiện không tham gia phân bổ kể từ tháng đó. Thiếu cấu hình cần được báo để HR xử lý, không tự gán hệ số mặc định.
- `DuToanServiceChargeNhanVien` lưu số tiền dự kiến của từng người, tham chiếu tới dòng quỹ `SERVICE_CHARGE` và đúng hệ số của nhân viên đó. Khóa ngoại ngăn chọn hệ số của người khác hoặc gắn chi tiết vào dòng thu nhập khác. Số tiền dự kiến do backend hoặc stored procedure tính. Giai đoạn này lưu theo tháng; công thức phân bổ, ngày công đủ điều kiện và làm tròn do nghiệp vụ chốt.
- Dòng `SERVICE_CHARGE` là quỹ dự kiến, bảng theo nhân viên là chi tiết phân bổ. Khi đã phân bổ, backend phải đối chiếu tổng `SoTienDuKien` với quỹ tương ứng trước khi trình, kiểm tra hệ số còn hiệu lực và tránh đưa cùng nhân viên vào cả quỹ chung lẫn quỹ bộ phận trong một phiên bản. Hồ sơ có quỹ mà chưa có chi tiết được trình bày là chưa phân bổ theo nhân viên.
- Khi đổi hệ số, thêm dòng bắt đầu từ tháng mới. Backend cần bảo vệ hệ số đã dùng trong hồ sơ đã trình để báo cáo đối chiếu được hệ số đã áp dụng. Bản dự toán giữ liên kết tới dòng hệ số đã dùng và số tiền dự kiến. Phân bổ Service Charge thực chi thuộc lần tính lương thực tế.

## Báo cáo quỹ trình Owner

- **Tổng thu nhập dự kiến** cộng nhóm `E`, gồm các khoản như lương cơ bản, phụ cấp, tăng ca, thưởng và Service Charge dự kiến phân bổ cho nhân viên.
- **Service Charge dự kiến** lưu thành dòng riêng trong `DuToanLuongKhoan` với `MaKhoan = 'SERVICE_CHARGE'`, `Nhom = 'E'` và `SoTien` là số tiền dự kiến phân bổ. Có thể nhập theo bộ phận hoặc nhập một khoản chung nếu chưa phân bổ. Cùng một khoản chỉ ghi một lần. View trả riêng `ServiceChargeDuKien` để Owner đối chiếu số tiền, còn `GrossDuKien` đã bao gồm khoản này. Ví dụ Gross 480 triệu có 40 triệu Service Charge thì Gross vẫn là 480 triệu. HR có thể ghi căn cứ dự kiến trong cột `CanCu`.
- **Chi thêm của doanh nghiệp** cộng nhóm `C`, dành cho khoản doanh nghiệp chịu ngoài tổng thu nhập. Thuế và bảo hiểm khấu trừ từ thu nhập của nhân viên đã nằm trong tổng thu nhập và không cộng thêm vào quỹ. Báo cáo này tập trung vào quỹ cần duyệt. Dự báo tiền thực lĩnh và kế hoạch dòng tiền có thể bổ sung khi có nhu cầu riêng.
- **Chi phí lương dự kiến** bằng tổng thu nhập dự kiến cộng phần doanh nghiệp chi thêm. **Quỹ trình duyệt** bằng chi phí lương dự kiến cộng nhóm `R` là dự phòng. Ví dụ tổng thu nhập 480 triệu, chi thêm 80 triệu và dự phòng 20 triệu thì quỹ trình duyệt là 580 triệu. Dự phòng dùng chung có thể đặt ở dòng toàn đơn vị.

Báo cáo hiển thị tháng mục tiêu, phiên bản, tổng số nhân sự dự kiến, số tiền theo nhóm và bộ phận, căn cứ cho các khoản, trạng thái và lịch sử duyệt. Chi tiết Service Charge theo bộ phận lấy từ các dòng có mã `SERVICE_CHARGE` và bộ phận tương ứng. View `VwTongHopDuToanLuong` cộng số nhân sự từ danh sách bộ phận và cộng số tiền từ danh sách khoản, tránh nhân số nhân sự khi một bộ phận có nhiều khoản. Bảng chỉ lưu số tiền thành phần nên tổng báo cáo luôn lấy từ các dòng của phiên bản đang xem.

## Trình duyệt và sử dụng

1. HR tạo bản `DRAFT`, nhập kế hoạch bộ phận và các khoản dự kiến. Backend kiểm tra kỳ hợp lệ, có dữ liệu trước khi trình và xác định phiên bản tiếp theo trong giao dịch. Khi thay đổi bảng con, backend cập nhật bản ghi cha trong cùng giao dịch để làm mới `Version`.
2. HR trình bản `SUBMITTED`. Backend kiểm tra quyền và `Version`, khóa chỉnh sửa các dòng và ghi sự kiện trình trong cùng giao dịch.
3. Owner duyệt hoặc trả lại. Backend xác minh quyền duyệt dành riêng cho dự toán, không dùng quyền sửa bảng lương. Trả lại chuyển bản hiện tại sang `RETURNED`; nếu HR trình lại thì sao chép thành một bản nháp mới để giữ đúng hồ sơ đã trình. Khi duyệt bản thay thế, cùng giao dịch chuyển bản `APPROVED` cũ sang `SUPERSEDED`, duyệt bản mới và ghi cả hai sự kiện. Tuần tự hóa các chuyển trạng thái theo tháng để tránh hai yêu cầu cạnh tranh.
4. Khi kỳ thực tế được khóa, nối bản `APPROVED` với `KyLuong` và lần tính `LOCKED` theo tháng và tiền tệ. Tổng chi thực tế dùng Gross cộng phần doanh nghiệp chi thêm, lấy từ `VwTongHopPhieuLuong`. Chênh lệch so với hạn mức được duyệt bằng quỹ trình duyệt trừ tổng chi thực tế. Báo cáo cũng có thể hiển thị chênh lệch với chi phí dự kiến trước dự phòng. Chỉ so sánh khi hai bên có cùng phạm vi khoản mục.
5. Khi tích hợp bước **Dự toán lương** trong giao diện, cho chọn tháng tương lai, nhập bảng theo bộ phận và xem bản trình Owner theo ID phiên bản. Hộp duyệt và trả lại nhận đúng phiên bản đã mở. Số tiền đã duyệt là căn cứ đối chiếu ngân sách; số chi trả vẫn do quy trình tính và chốt lương xác định.

[Script SQL đề xuất](./payroll-budget-schema.proposed.sql) tạo các bảng, khóa ngoại và view báo cáo. Quyền Owner, kiểm tra hợp lệ trước khi trình và chuyển trạng thái xuyên bảng cần được triển khai qua API hoặc stored procedure. Script dự toán phụ thuộc vào danh mục `dbo.BoPhan` và `dbo.NhanVien` tại thời điểm tạo bảng.
