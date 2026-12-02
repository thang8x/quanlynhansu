# Tích hợp hợp đồng lao động V1

Nguồn: đặc tả Frontend API Integration Specification V1 do người dùng cung cấp.

## Đã triển khai

- Sáu operation GraphQL trong `src/graphql/queries/contracts.ts`; service dùng Apollo/session hiện có, không fallback mock.
- Danh sách có filter, phân trang và sắp xếp phía backend; detail luôn gọi `thongTinHopDong(id)`.
- Tạo hợp đồng và phụ cấp bằng payload whitelist, không gửi ID/audit/name fields.
- Chuyển trạng thái qua dialog xác nhận; khóa thao tác khi gửi và tải lại detail/list sau thành công.
- `/contracts/expiry` gọi API không truyền ngày, cảnh báo theo 0–7, 8–15, 16–30 ngày; không cập nhật trạng thái tự động.
- Tuyển dụng → mở hồ sơ → Tạo hợp đồng thử việc (chỉ trạng thái 5).
  Dialog tải lại detail tuyển dụng, gọi một mutation, hiển thị ID backend trả về và refresh danh sách/detail tuyển dụng.
- Validation ngày, số tiền, phụ cấp; mapping lỗi nghiệp vụ; lỗi exception không hiển thị stack trace.

## Các điểm cần backend cung cấp để hoàn thiện cấu hình

- Đặc tả chưa có bảng mã/trình tự trạng thái. UI cho nhập mã và dùng tên backend trả về khi có; không áp dụng workflow 1–5 của mock cũ.
- Loại hợp đồng dùng danhSachMasterCode với phanLoai = '07'; bộ phận/chức vụ dùng danhSachBoPhan/danhSachChucVu. Combobox hiển thị tên và chọn mã, có tìm kiếm và tải lại khi lỗi.
- Bộ phận mới là lựa chọn trên form: CreateHopDongInput V1 chưa có maBoPhan nên không gửi trường này. Phụ cấp vẫn nhập mã trực tiếp.
- Session hiện có chỉ trả roleId, không trả danh sách permission.
  `useContractPermission` ánh xạ bốn mã quyền sang chính sách role hiện có; HOPDONG_STATUS_UPDATE dùng quyền approve.
  Backend vẫn phải kiểm tra quyền. Cần đổi adapter khi có permission claims thật.
- Schema snapshot `docs/graphql-schema.local.json` chưa chứa sáu API hợp đồng mới.
  Operation được viết theo đặc tả; chưa kiểm chứng end-to-end với backend đang chạy.
- Không thực hiện sửa/gia hạn/thanh lý/đính kèm/lịch sử hợp đồng hoặc tự tạo nhân viên riêng.
- Các component/utility mock cũ còn được giữ cho code legacy nhưng không nằm trong luồng hợp đồng vừa tích hợp.

## Kiểm chứng

- 19 test hợp đồng kiểm tra API payload, paging/filter/sort, lỗi, ngày, tiền, phụ cấp và một mutation thử việc.
- Build production và kiểm tra ESLint trên các file thay đổi.
- Bộ test toàn dự án: 108 pass / 7 fail. Bảy lỗi nằm ở test schema tuyển dụng do tên
  `__SearchResult`, `__SchemaDefinition` trong snapshot dùng tiền tố dành riêng của GraphQL;
  snapshot và test tuyển dụng đó không được sửa trong thay đổi này.



## Đồng bộ với backend hiện tại — 28/11/2026

Phần cập nhật này thay thế các giới hạn kiểm chứng schema của mục V1 ở trên đối với màn hình danh sách hợp đồng.

- Frontend development dùng `VITE_API_URL=https://localhost:7070/graphql` qua Apollo/session hiện có; giữ header Bearer và xử lý refresh/expire session.
- Dashboard hiện tính toán từ `danhSachHopDong` (xem mục cuối); chế độ theo nhân viên gọi `danhSachNhanVienHopDong`; mở rộng nhân viên gọi `hopDongTheoNhanVien` có phân trang riêng. Chế độ tất cả hợp đồng vẫn dùng `danhSachHopDong`; nút Xem dùng `thongTinHopDong`.
- Đã đối chiếu trực tiếp năm GraphQL documents trên với introspection của endpoint đang chạy: tên query, argument, các trường và kiểu dữ liệu đều hợp lệ. CORS preflight chấp nhận cả `http://127.0.0.1:5173` và `http://localhost:5173`.
- State danh sách lấy pageIndex/pageSize/totalRecords do API trả về. Mã nhân viên được trim trước khi tải lịch sử. Bộ lọc và sắp xếp màn hình quản lý gửi backend; riêng Dashboard tổng hợp ở frontend từ toàn bộ danh sách.
- Khi server chưa có các query mới, hiển thị thông báo dịch vụ chưa cập nhật bằng mã `HOPDONG_API_UNAVAILABLE` (vi/en/fr); lỗi xác thực và mất kết nối vẫn đi qua luồng xử lý hiện có. Không chuyển sang dữ liệu giả hay hiển thị lỗi thành thống kê 0.
- 56 test tập trung cho service, state, schema và màn hình danh sách đã đạt. Build frontend đạt. Kiểm tra HTTP không dùng token xác nhận cả ba query mới vẫn trả `AUTH_NOT_AUTHENTICATED` khi chưa đăng nhập; chưa kiểm thử giao diện bằng phiên đăng nhập của người dùng trong lượt cập nhật này.

## Chế độ nhân viên với hai bảng và sidebar bộ phận

Màn hình theo nhân viên dùng hai bảng riêng: bảng nhân viên phía trên và bảng hợp đồng phía dưới. Chỉ tải hợp đồng khi chọn nhân viên; dòng được chọn được tô nền và có nút Chọn/Đang chọn. Nhấn nhân viên khác cập nhật bảng hợp đồng, không chèn lịch sử vào giữa các dòng nhân viên. Hai bảng có phân trang riêng; cache hợp đồng vẫn được dùng khi chọn lại nhân viên. Cập nhật hợp đồng sẽ tải lại người đang chọn nếu nhân viên đó vẫn còn trong danh sách.

Sidebar bên trái lấy bộ phận từ API danh mục, có tìm kiếm theo tên/mã, lựa chọn Tất cả bộ phận và trạng thái loading/error/empty. Chọn bộ phận gửi `maBoPhan` tới backend ngay, dùng chung cho hai chế độ và giữ khi đổi chế độ. Theo quy tắc API hiện tại, bộ phận dùng để lọc là bộ phận ghi trên hợp đồng; bảng hợp đồng của người đã chọn vẫn hiển thị toàn bộ lịch sử. Đổi bộ phận/trang/bộ lọc hoặc chế độ xóa lựa chọn nhân viên để tránh hiển thị dữ liệu sai ngữ cảnh.

## Tab Dashboard và Hợp đồng lao động

Dashboard là tab mặc định; các deep link hợp đồng/từ khóa vẫn mở tab Hợp đồng lao động. Tab Dashboard giữ 4 KPI và thêm biểu đồ donut theo loại, thanh ngang theo bộ phận; danh sách hợp đồng sắp hết hạn và chờ ký có phân trang riêng. Thêm cảnh báo số nhân viên có nhiều hợp đồng cùng hiệu lực. Các biểu đồ phân bố toàn bộ lịch sử; tên nhóm chưa xác định được giữ trong tổng, không bỏ dữ liệu.

Theo yêu cầu triển khai tạm thời, Dashboard chỉ gọi API hiện có `danhSachHopDong` qua `contractService.getList`. Tải lần lượt từng trang (yêu cầu 100 dòng/trang, duyệt tiếp theo dữ liệu thực tế), không gửi bộ lọc, sắp xếp ổn định theo ngày ký. Chỉ công bố snapshot sau khi đủ tổng số hợp đồng; lỗi ở bất kỳ trang nào, tổng thay đổi, trang lặp/rỗng bất thường đều báo lỗi và cho tải lại, không hiển thị thống kê từ dữ liệu thiếu. Chuyển tab hoặc request tải lại mới sẽ bỏ kết quả cũ và ngừng tải thêm trang của request cũ.

`src/utils/contract-dashboard.ts` chứa hàm tổng hợp thuần, tách khỏi adapter tải dữ liệu trong `useContractDashboard`. KPI, biểu đồ loại/bộ phận, số nhân viên nhiều hợp đồng hiệu lực và hai danh sách đều tính từ cùng snapshot. Mã nhân viên/loại/bộ phận được trim; nhân viên chỉ đếm một lần, mã thiếu được đưa vào nhóm chưa xác định. Hợp đồng hiệu lực phải ACTIVE và ngày bắt đầu <= hôm nay, ngày kết thúc null hoặc >= hôm nay. Sắp hết hạn chỉ gồm hợp đồng hiệu lực có ngày kết thúc trong 0–30 ngày (bao gồm hai đầu); ngày thống kê theo múi giờ Việt Nam. Chờ ký gồm PENDING, ưu tiên ngày ký cũ nhất. Không thay đổi trạng thái nghiệp vụ.

Hai danh sách phân trang cục bộ sau khi tải đủ dữ liệu, không gọi lại API khi chuyển trang. Tải lại sẽ đọc lại toàn bộ nguồn, đồng thời cập nhật các khối; lỗi tải nguồn được hiển thị ở cả thống kê và danh sách. Không fallback mock hay coi lỗi là số 0. Nút Xem tiếp tục dùng ContractInspector hiện có.

Bấm biểu đồ/Xem tất cả mở tab Hợp đồng lao động với bộ lọc backend hiện có. Riêng sắp hết hạn gửi ACTIVE, ngayBatDauDen=hôm nay, ngayKetThucTu=hôm nay, ngayKetThucDen=hôm nay+30; không gửi chiSapHetHan và không phụ thuộc schema mới. Màn hình quản lý vẫn phân trang backend và chỉ tải lịch sử khi chọn nhân viên; chỉ Dashboard tải toàn bộ dữ liệu. Gọi thống kê getDashboardStatistics/thongKeHopDong không còn nằm trong luồng Dashboard hiện tại. API tổng hợp đã khai báo được giữ để phát triển/tích hợp sau.

Giải pháp này dùng bộ nhớ và số request tăng theo tổng số hợp đồng. API phân trang hiện tại không cung cấp snapshot/version, nên dữ liệu có thể thay đổi giữa các trang; frontend phát hiện tổng thay đổi hoặc trang không tiến triển và yêu cầu tải lại. Khi có API Dashboard, thay adapter tải/tổng hợp mà vẫn giữ các component giao diện.