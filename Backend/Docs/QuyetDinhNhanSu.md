# Quyết định nhân sự — API phase 1

Sử dụng các bảng hiện có QuyetDinhNhanSu, QuyetDinhNhanSuNhanVien, QuyetDinhNhanSuChiTietBoNhiem và QuyetDinhNhanSuChiTietLuong. Không tạo lại bảng, không chạy DROP TABLE của script tham khảo. Bảng QuyetDinhNhanSuPheDuyet không được đọc/ghi; QuyetDinhNhanSuApDung chỉ được kiểm tra để bảo vệ bản ghi đã đi vào xử lý, không được tạo hàng đợi hay cập nhật trong phase này.

## API GraphQL

POST /graphql qua cơ chế Bearer/session hiện có. Mọi API trả `{ isResults, message, data }`. Khi isResults=false, frontend phải giữ bản đang sửa và dịch mã `message` theo ngôn ngữ hiện tại. Các mã lỗi nằm trong `ErrorMessagesCode.QuyetDinhNhanSu`; BE không trả câu thông báo theo ngôn ngữ. FE ánh xạ các mã `QDNS_*` trong `src/locales/{vi,en,fr}/system.json`, dùng `getApiErrorMessage` khi hiển thị lỗi.

- `taoQuyetDinhNhanSu(input: QuyetDinhSaveInput!)`: tạo header trạng thái 01 và toàn bộ chi tiết trong một transaction.
- `capNhatQuyetDinhNhanSu(input: QuyetDinhUpdateInput!)`: sửa trạng thái 01 hoặc 03. Id và RowVersion bắt buộc.
- `huyQuyetDinhNhanSu(input: QuyetDinhStatusInput!)`: buộc trạng thái 99; không xóa header/danh sách/chi tiết.
- `capNhatTrangThaiQuyetDinhNhanSu(input: QuyetDinhStatusInput!)`: chuyển trạng thái, không ghi phê duyệt nhiều cấp hay áp dụng nhân sự.
- `danhSachQuyetDinhNhanSu(keyword, trangThai, pageIndex, pageSize)`: phân trang server, tối đa 100/trang, header + số nhân viên + bộ phận tóm tắt; không tải chi tiết lương từng quyết định.
- `thongTinQuyetDinhNhanSu(id: ID!)`: trả đủ header, danh sách nhân viên, các dòng bổ nhiệm và lương.
- `danhMucThanhPhanLuongQuyetDinh`: thành phần đang hoạt động từ ThanhPhanLuong, gồm ID/mã/tên/cờ BHXH.
- `luongNhanVienQuyetDinh(maNhanVien, ngayHieuLuc)`: snapshot lịch sử lương có hiệu lực tại ngày chọn từ LichSuLuongNhanVien. Không tự lấy lương từ dữ liệu mẫu/hợp đồng khác.

ID bigint được GraphQL biểu diễn bằng ID (chuỗi); frontend không chuyển ID sang Number. RowVersion là chuỗi hex 18 ký tự, ví dụ `0x0000000000000001`. Backend đọc byte[8], xuất hex và gửi tham số SQL Binary(8) khi đối chiếu. Không dùng RowVersion như một số revision của JavaScript.

## Bộ mã và trình tự

- 01: Nháp. 02: Chờ phê duyệt. 03: Điều chỉnh quyết định. 04: Đã duyệt. 05: Ban hành. 99: Hủy.
- Trình tự: 01→02; 02→03 hoặc 04; 03→02; 04→03 hoặc 05. Các trạng thái chưa hủy có thể chuyển sang 99; 99 là trạng thái kết thúc.
- Gửi/duyệt/ban hành yêu cầu có ít nhất một nhân viên. Lưu nháp cho phép danh sách rỗng.
- 02/04/05 chốt danh sách và ghi NgayChotDanhSach; 03 bỏ chốt để sửa và gửi lại. Ban hành ghi NguoiBanHanh/NgayBanHanh từ người đăng nhập và thời gian server. Hủy giữ thông tin ban hành cũ nếu đã có.
- PhamViApDung: ALL (toàn đơn vị), DEPARTMENT (bộ phận), EMPLOYEE (nhân viên). CachXacDinhDoiTuong và NguonDoiTuong: B (bộ phận), N (chọn nhân viên).
- LoaiBienDong: D (điều chuyển), B (bổ nhiệm), M (miễn nhiệm). D/B yêu cầu bộ phận/chức danh mới hợp lệ, chức danh phải thuộc bộ phận đó.
- LoaiQuyetDinh là một MaKey tối đa 5 ký tự thuộc MasterCode và bắt đầu 09.

API chủ động ghi 01 khi tạo, không dùng default D0 trong DDL cũ. Không tự migration bản ghi D0 hoặc sửa default database. Bản ghi cũ ngoài bộ mã trên cần được rà soát trước khi đưa vào luồng mới.

## Transaction và bulk

Một lượt SqlBulkCopy đưa nhân viên, chi tiết công tác và lương vào bảng tạm #DecisionStage, có RowKind phân loại, BatchSize=1000 và ánh xạ cột tường minh. Sau đó SQL tách tập dòng, kiểm tra tham chiếu và ghi các bảng thật bằng thao tác tập hợp. Tất cả nằm trong cùng connection/transaction với header; bất kỳ lỗi nào đều rollback.

Khi sửa, nhân viên còn trong danh sách giữ ID QuyetDinhNhanSuNhanVien. Người bị bỏ được xóa khỏi tập chi tiết của bản đang sửa; chi tiết bổ nhiệm/lương được thay bằng tập người dùng gửi. Vì vậy các mảng là trạng thái đầy đủ, không phải partial patch. Mảng rỗng chủ động xóa các chi tiết tương ứng. ID chi tiết bổ nhiệm/lương có thể được cấp lại; không dùng chúng làm khóa chỉnh sửa ở frontend. Nếu đã có bản ghi QuyetDinhNhanSuApDung thì từ chối sửa chi tiết để bảo vệ liên kết xử lý.

Bộ phận/chức danh cũ của nhân viên được chụp từ NhanVienCongViec đang IsActive, không lấy từ client. Snapshot này được giữ khi sửa. Giá trị lương cũ ưu tiên dòng snapshot đã lưu theo thành phần/ngày bắt đầu, sau đó lịch sử lương có hiệu lực, sau cùng mới là giá trị cũ client gửi khi chưa có lịch sử. Phải kiểm tra nguồn nếu thành phần chưa từng có lịch sử (frontend khởi tạo 0, có ghi chú rõ).

Giới hạn 5.000 nhân viên, 50.000 dòng chi tiết. Kiểm tra trùng nhân viên, trùng ngày biến động công tác, giá trị decimal(18,2) không âm, cặp CO_DINH/V hoặc TY_LE/P, khoảng ngày hợp lệ và không chồng lấn cùng thành phần lương. TyLeDieuChinh theo decimal(9,4); các metadata phương thức/nguồn và mức tính tùy chọn được giữ, chưa tính toán áp dụng ở phase này.

## Quyền và audit

QDNS_VIEW cho Admin/Owner/HR Manager/HR Staff/HOD hoặc permission tương ứng. QDNS_MANAGE cho Admin/HR Manager/HR Staff hoặc permission tương ứng. QDNS_STATUS cho các vai trò thực hiện luồng hoặc permission tương ứng; service kiểm tra riêng đích chuyển: duyệt/điều chỉnh cần Admin/Owner/HR Manager hoặc QDNS_STATUS, thao tác soạn/gửi/ban hành/hủy cần quyền quản lý. HR Staff chỉ sửa/gửi/hủy bản do chính mình tạo, trừ khi có QDNS_MANAGE được cấp rõ ràng.

CreatedBy/NguoiDeXuat/UpdatedBy/NguoiBanHanh lấy từ sub/NameIdentifier của JWT (username). Frontend không gửi audit. Không dùng vai trò mô phỏng để gọi API. Header được khóa UPDLOCK/HOLDLOCK khi ghi và đối chiếu RowVersion, trả lỗi yêu cầu tải lại khi có xung đột.

## Frontend

Service employee-decision.service.ts sử dụng Apollo/session hiện có, bỏ seed/localStorage làm nguồn dữ liệu. Form mở lại bằng API chi tiết; lưu/bước gửi chờ mutation hoàn tất, chuyển trạng thái dùng RowVersion đã đọc. Loại master 09 vẫn chọn đơn. Nội dung form ánh xạ sang GhiChu (tối đa 1.000 ký tự); tiêu đề 250 và lý do 1.000 ký tự.

Danh sách/dashboard tải các trang header để giữ các bộ lọc/thống kê hiện có; mỗi trang dùng API phân trang server. Chi tiết chỉ tải khi mở quyết định. Biểu đồ trạng thái lấy số lượng quyết định thật. Danh sách nhân viên áp dụng và các dòng chi tiết được lưu; điều kiện lọc tạm ở bước chọn đối tượng không lưu thành quy tắc động. Chênh lệch tiền chỉ tổng hợp dòng cố định cùng kỳ; dữ liệu tỷ lệ hoặc khác kỳ hiển thị “—”, không cộng % thành VND.

Editor lương sử dụng ID thành phần thật, cách tính cố định/tỷ lệ, ngày bắt đầu/kết thúc và lý do. Metadata mức tính/phương thức/nguồn cũ được bảo toàn trong payload whitelist. Màn hình ban hành chỉ đổi 04→05; không bắt tải PDF hoặc giả lập ký số. Lịch sử áp dụng nhân sự và quản lý tệp là phase sau.

## Kiểm chứng

Tests/DecisionChecks kiểm tra schema, ma trận trạng thái, validation và giao dịch. Chế độ --sql dùng CSDL cấu hình hiện tại nhưng mọi fixture/bản ghi test nằm trong transaction luôn rollback, không commit dữ liệu test. Danh mục thiếu chỉ được tạo tạm trong transaction đó. Kiểm thử frontend đối chiếu tất cả GraphQL operations với docs/decision-api-schema.graphql và kiểm tra payload/mapping/render.

Build và khởi động lại backend để nạp schema/DI mới trước khi chạy frontend. Cần dữ liệu thật cho MasterCode 09 và ThanhPhanLuong; không tự seed dữ liệu mẫu vào danh mục thật.
