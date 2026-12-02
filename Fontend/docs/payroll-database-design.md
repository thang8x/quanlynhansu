# Thiết kế cơ sở dữ liệu Lương

Thiết kế tiếp nối kỳ chấm công và hợp đồng của HRMS. Mỗi tháng có một kỳ lương chính và kỳ đó tham chiếu chính xác một `KyChamCongId`. Mỗi lần tính tạo một phiên bản bảng lương với phiếu, số liệu đã tính và tham chiếu nguồn. Hồ sơ sửa sau khi khóa được đưa vào một kỳ mở bằng khoản điều chỉnh có tham chiếu dòng gốc.

DDL đề xuất nằm trong [payroll-schema.proposed.sql](./payroll-schema.proposed.sql). Phạm vi giai đoạn đầu là một đơn vị vận hành, một bảng lương chính mỗi tháng và một loại tiền cho cả kỳ. DDL tạo bảng và view tổng hợp. Backend hoặc stored procedure đọc dữ liệu nguồn, áp dụng quy tắc tính lương và ghi kết quả. Giai đoạn này lưu số liệu cần để hiển thị phiếu và tham chiếu nguồn. Việc lưu cấu hình và toàn bộ dữ liệu đầu vào để tái chạy đúng lịch sử sẽ được xem xét ở giai đoạn sau.

```mermaid
erDiagram
    KY_CHAM_CONG ||--o| KY_LUONG : "nguồn công"
    KY_LUONG ||--o{ LAN_TINH_LUONG : "các lần tính"
    LAN_TINH_LUONG ||--o{ PHIEU_LUONG : "kết quả"
    NHAN_VIEN ||--o{ PHIEU_LUONG : "nhân viên"
    PHIEU_LUONG ||--o{ PHIEU_LUONG_HOP_DONG : "hiệu lực hợp đồng"
    HOP_DONG_LAO_DONG ||--o{ PHIEU_LUONG_HOP_DONG : "nguồn hợp đồng"
    PHIEU_LUONG ||--o{ PHIEU_LUONG_KHOAN : "chi tiết số tiền"
    HOP_DONG_LAO_DONG_PHU_CAP o|--o{ PHIEU_LUONG_KHOAN : "nguồn phụ cấp"
    LAN_TINH_LUONG ||--o{ LOI_TINH_LUONG : "lỗi và cảnh báo"
    LAN_TINH_LUONG ||--o{ NHAT_KY_LUONG : "lịch sử thao tác"
```

## Dữ liệu nguồn

- **Công tháng.** Đọc `dbo.BangTongHopCongThang` theo `KyChamCongId`, dùng cùng nguồn với truy vấn bảng công tháng hiện tại. Đối chiếu kỳ công và tháng lương trước khi tính. Điều kiện đề xuất là kỳ công có `NgayChot` và ở trạng thái khóa `L`, có `NgayKhoa`. Backend phải kiểm tra bảng tổng hợp còn khớp dữ liệu đã khóa. Ghi lại ID dòng công, số công chuẩn, công thực tế và công hưởng lương vào phiếu. Khi nguồn không có dòng, giữ giá trị thiếu và sinh lỗi nghiệp vụ thay vì quy đổi thành công bằng 0.
- **Hợp đồng và phụ cấp.** Đọc `dbo.HopDongLaoDong` và `dbo.HopDongLaoDongPhuCap` theo hiệu lực. Nếu có thay đổi giữa kỳ, chia đoạn theo ngày, chọn hợp đồng đủ điều kiện áp dụng cho từng đoạn và lưu giá trị lương cơ bản, lương thử việc, mức đóng theo từng đoạn. Số tiền phụ cấp nằm ở dòng khoản lương. Nếu hai hợp đồng đồng thời có thể áp dụng hoặc thiếu dữ liệu để phân bổ số công giữa các đoạn, tạo lỗi chặn duyệt. Chỉ số công tháng tự nó không đủ để phân bổ giữa hai đoạn.
- **Tăng ca, ca đêm và phí phục vụ.** Dùng lần duyệt hoặc lần phân bổ được chọn theo chính sách kỳ. Tránh trả trùng cùng một khoản tăng ca từ tổng hợp công và hồ sơ duyệt. Khi chưa có nguồn phân bổ phí phục vụ chính thức, chỉ đưa vào bảng lương qua khoản có tài liệu nguồn và trạng thái phê duyệt.
- **Bảo hiểm và thuế.** Backend hoặc stored procedure đọc chính sách có hiệu lực. Dòng khoản lương lưu cơ sở tính, tỷ lệ áp dụng nếu có và kết quả. Các khoản người lao động chịu và doanh nghiệp chịu có nhóm riêng. Schema hỗ trợ chính sách thay đổi theo thời gian. Mức, trần, biểu thuế và cách làm tròn cần được chốt với nghiệp vụ trước khi triển khai tính tiền.

## Các bảng và số tiền

- `KyLuong` quản lý kỳ tháng, kỳ công nguồn và loại tiền. `LanTinhLuong` lưu trạng thái, phiên bản bộ tính và mã yêu cầu `RequestId`. Mỗi kỳ có tối đa một lần tính đang chạy và một kết quả hiện hành.
- `PhieuLuong` có tối đa một phiếu mỗi nhân viên trong một lần tính. Tên, bộ phận và chức vụ được lưu cùng phiếu để hiển thị lịch sử đúng thời điểm. `PhieuLuongHopDong` lưu các đoạn hợp đồng phục vụ đối chiếu.
- `PhieuLuongKhoan` ghi các dòng thu nhập (`E`), khấu trừ người lao động (`D`) và phần doanh nghiệp chi thêm (`C`). Mỗi dòng có mã khoản, số tiền cuối cùng theo quy tắc làm tròn của kỳ và nguồn giải trình. Khi điều chỉnh giảm một khoản, dùng giá trị âm đúng nhóm và bắt buộc tham chiếu khoản gốc hoặc chứng từ điều chỉnh được duyệt. `KhoaDong` ổn định trong phạm vi phiếu để chống ghi trùng.
- `VwTongHopPhieuLuong` lấy Gross từ nhóm thu nhập, lấy thực lĩnh bằng Gross trừ nhóm khấu trừ, và trả riêng phần doanh nghiệp chi thêm. Ví dụ các khoản thu nhập 10.000.000 và 1.000.000, khấu trừ 800.000, cho Gross 11.000.000 và thực lĩnh 10.200.000. Các số tiền dùng `decimal`. API nên trả chuỗi thập phân và chuỗi cho ID `bigint` ở hợp đồng frontend.
- `LoiTinhLuong` lưu cảnh báo và lỗi chặn theo lần tính hoặc theo phiếu. `NhatKyLuong` lưu hành động, tác nhân, thời điểm và lý do từ chối, thay phiên bản hoặc điều chỉnh. Tài khoản nhận tiền thuộc quy trình chi trả riêng. Phiếu lương có thể hiển thị tài khoản đã che số từ dịch vụ có quyền đọc.

## Liên kết phụ cấp hợp đồng

Dòng phụ cấp lấy từ hợp đồng dùng `LoaiNguon = 'PHU_CAP_HOP_DONG'` và `Nhom = 'E'`. Cặp `(MaHopDongNguon, MaPhuCapNguon)` là khóa ngoại sang `HopDongLaoDongPhuCap(MaHopDong, MaPhuCap)`. Hai cột bắt buộc có giá trị với nguồn này và để trống ở các nguồn khác. Migration hợp đồng cần chạy trước vì bảng phụ cấp nguồn phải có khóa duy nhất trên hai cột.

Ví dụ một dòng lương dùng `MaKhoan = 'PHU_CAP'`, `MaHopDongNguon = 'HD001'` và `MaPhuCapNguon = 'PC001'`. `SoTien` lưu số tiền đưa vào phiếu. Các cột `SoLuong`, `DonGia` và `TyLe` ghi các giá trị áp dụng nếu có. Nếu cùng phụ cấp được tính cho nhiều đoạn hợp đồng, ghi từng dòng với `KhoaDong` riêng. Backend kiểm tra hợp đồng nguồn thuộc nhân viên của phiếu và áp dụng đúng đoạn hiệu lực trước khi ghi.

Khóa ngoại giữ dòng phụ cấp nguồn khi đã có phiếu tham chiếu. Khi ngừng áp dụng, dùng trạng thái `IsActive = 0` và giữ dòng để truy vết. Việc cập nhật cấu hình phụ cấp về sau không thay đổi số tiền của phiếu đã tính.

## Giao dịch nghiệp vụ cần triển khai

1. **Bắt đầu tính.** Kiểm tra quyền, khóa hàng kỳ lương trong giao dịch, xác minh kỳ công và trạng thái của lần tính hiện hành. Đọc nguồn nhất quán trong phạm vi lần tính. Gửi lại cùng `RequestId` trong cùng kỳ trả lần tính đã có. Tính lại từ dữ liệu mới phải dùng `RequestId` mới. Phiên bản mới bắt đầu ở `RUNNING`.
2. **Công bố để rà soát.** Ghi đủ phiếu, đoạn hợp đồng, khoản và lỗi. Backend đối chiếu số lượng nhân viên và tổng tiền trước khi chuyển sang `REVIEW`. Trong một giao dịch, khóa lại hàng kỳ lương, xác minh phiên bản hiện hành chưa được duyệt hoặc khóa, chuyển bản `REVIEW` cũ sang `SUPERSEDED` rồi bật bản mới làm hiện hành. Nếu tính thất bại, đánh dấu `FAILED` và giữ kết quả hiện hành. Nếu worker dừng giữa chừng, phục hồi bằng cách nhận lại cùng mã yêu cầu hoặc đánh dấu thất bại theo cơ chế giám sát; phần kết quả đang chạy không xuất hiện trong truy vấn hiện hành.
3. **Duyệt và khóa.** Hai thao tác dùng cùng khóa hàng kỳ lương và kiểm tra `Version` mà người dùng đã xem. Duyệt chỉ áp dụng với bản hiện hành ở `REVIEW`, đủ dữ liệu, không có lỗi chặn và không có lần tính mới đang chạy. Khóa chỉ áp dụng từ `APPROVED`. Cập nhật trạng thái và nhật ký trong cùng giao dịch. Người sửa số tiền không cập nhật trực tiếp phiếu đã duyệt hoặc đã khóa. Nếu nghiệp vụ cần trả lại bản duyệt trước khóa, dùng thao tác riêng có lý do và nhật ký.
4. **Sửa sau khóa.** Tạo khoản điều chỉnh trong kỳ lương mở, có lý do, chứng từ và `KhoanGocId` khi điều chỉnh một dòng cụ thể. Kiểm tra nhân viên trên dòng gốc khớp phiếu mới. Giữ phiếu khóa và tái dựng được số đã phát hành.

Khóa, kiểm tra ngày và dữ liệu nguồn, quyền theo phạm vi, quy trình duyệt và ghi nhật ký là trách nhiệm của đường ghi do backend kiểm soát. Chỉ cấp quyền đọc và quyền gọi đường ghi tương ứng. Nhân viên chỉ xem phiếu của chính mình sau khi bản lương được phép phát hành. Quy trình chi trả, bảng chuyển khoản và tích hợp kế toán nằm ngoài schema giai đoạn này.

## Kết nối giao diện

`PayrollListView.vue` hiện tính Gross và Net trong Vue, cập nhật trạng thái từng dòng và dùng chung với màn phí phục vụ. Khi backend sẵn sàng, đổi sang API đọc kỳ, danh sách phiếu hiện hành có phân trang, chi tiết phiếu theo ID và các thao tác tính, duyệt, khóa theo từng kỳ. Tính KPI theo toàn kỳ hoặc bộ lọc rõ ràng ở server. Xuất dữ liệu theo quyền và phiên bản đang xem, không suy ra kết quả xuất từ các dòng đang hiện trên một trang.

Trước khi đưa migration vào backend, kiểm tra schema trên môi trường thử nghiệm và chốt cách chọn hợp đồng/phụ cấp giữa tháng, cách tính công hưởng lương theo đoạn, nguồn phí phục vụ, quy tắc làm tròn và thông tin người có quyền duyệt. Đối chiếu kết quả song song với một kỳ lương mẫu đã được xác nhận.
