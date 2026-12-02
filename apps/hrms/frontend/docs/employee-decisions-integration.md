> Task 3 đã chuyển module sang API/CSDL thật. Tài liệu hiện tại: [Quyết định nhân sự phase 1](./employee-decisions-phase1-api.md). Các mô tả prototype/localStorage bên dưới là lịch sử Task 1–2, không còn là nguồn lưu của module.


## Task 1: Danh mục thật trên màn hình tạo quyết định

- Danh sách bộ phận lấy từ `danhSachBoPhan`. Chức danh dùng `danhSachChucVu(maBoPhan)` hiện có; mã API vẫn là ChucVu.
- Chọn nhiều bộ phận sẽ tải chức danh và nhân viên của từng bộ phận, gộp theo mã và loại trùng. Chưa chọn bộ phận thì không tải toàn bộ nhân viên. Phạm vi toàn đơn vị gọi API không lọc bộ phận.
- Nhân viên lấy qua `danhSachNhanVien(maBoPhan)`; bộ lọc áp dụng lên công việc IsActive trong NhanVienCongViec. Tìm tên/mã và lọc chức danh được áp dụng trên danh sách thuộc phạm vi đã tải.
- Phạm vi và snapshot quyết định tiếp tục lưu tên bộ phận/chức danh để tương thích dữ liệu prototype. Adapter ánh xạ danh mục tên sang mã trước khi gọi API. Khi nhiều mã có cùng tên, tải và gộp mọi mã tương ứng.
- Đổi phạm vi sẽ xóa lựa chọn chức danh không phù hợp (chỉ với bản nháp được sửa); không tự xóa nhân viên hay nội dung điều chỉnh đã chọn. Kết quả trả về chậm bị bỏ qua khi đổi bộ phận/rời màn hình. Có loading, empty, error và tải lại; không fallback danh mục mẫu.
- Bộ phận đích ở bước 4 tải danh sách chức danh riêng. Đổi bộ phận đích xóa chức danh đích; áp dụng chung chức danh phải cùng bộ phận hoặc chọn cả bộ phận mới.
- Loại quyết định dùng select đơn; vẫn lưu mảng types có đúng một phần tử để tương thích các màn hình đọc. Validation và lưu bản nháp từ chối nhiều loại; dữ liệu cũ không tự bị cắt loại.
- Bản nháp mới không tự gán nhân viên mẫu hay lý do mẫu. Metadata nhân viên API được lưu cùng từng dòng thay đổi để mở lại/copy vẫn giữ tên và snapshot.
- API nhân viên hiện chưa cung cấp lương/phụ cấp/loại hợp đồng. Màn hình chọn nhân viên hiển thị dấu “—” cho các trường này; không dùng mức lương từ dữ liệu mẫu. Chức năng lọc loại hợp đồng tạm không khả dụng do chưa có nguồn dữ liệu. Task này chưa tích hợp dữ liệu lương/phụ cấp hay API lưu/phê duyệt quyết định; luồng quyết định vẫn là prototype lưu trên trình duyệt, không ghi hồ sơ HRMS.
- Backend cần build và restart để nạp tham số maBoPhan mới. Schema kiểm chứng: `decision-directory-schema.graphql`.

## Task 2: Loại quyết định từ MasterCode 09

Combobox tạo quyết định gọi operation MASTER_CODES hiện có: danhSachMasterCode(phanLoai: "09"). Backend đã lọc theo tiền tố MaKey; frontend tiếp tục trim, lọc mã bắt đầu bằng 09, loại nhãn rỗng/trùng mã và sắp xếp theo mã. Hiển thị TenGiaTri, giá trị chọn là MaKey, chọn đúng một loại. Không dùng danh sách loại prototype làm nguồn combobox và không tự chọn loại đầu tiên.

Bản nháp lưu typeCode (mã) và types gồm một nhãn tên tại thời điểm chọn để giữ tương thích màn hình danh sách/chi tiết/dashboard. Lưu và sao chép giữ cả mã lẫn nhãn. Bộ lọc danh sách quyết định lấy tên loại từ các bản ghi đã lưu để hỗ trợ loại master mới. Validation chấp nhận mã 09 kèm nhãn, không giới hạn tên trong danh sách prototype.

Danh mục loại tải độc lập với bộ phận/nhân viên; có loading/error/empty và tải lại. Chỉ cho lưu, tiến bước hoặc gửi khi loại được chọn còn thuộc danh mục đã tải thành công. Bản nháp cũ chỉ có tên được ánh xạ khi có đúng một mục master trùng tên; loại mất khỏi danh mục, nhiều tên trùng hoặc bản cũ có nhiều loại cần chọn lại. Tải danh mục không tự sửa bản nháp, không cắt dữ liệu cũ và không thay đổi bản chỉ xem. Kết quả request cũ hoặc trả về sau khi rời trang bị bỏ qua.

Không cần bổ sung API hay sửa database cho Task 2. Luồng lưu/phê duyệt quyết định tiếp tục là prototype như Task 1.
