# Báo cáo rà soát UX: Nhân viên và Hợp đồng

**Ngày rà soát:** 03/11/2026  
**Phạm vi:** định tuyến, menu, màn hình danh sách, bảng dùng chung và các luồng hồ sơ liên quan. Đã rà soát mã nguồn và smoke test giao diện trên trình duyệt local; chưa kiểm tra ma trận vai trò hoặc responsive trên mọi kích thước.

## Tóm tắt

Hai module đã có các luồng riêng cho danh sách, tạo/sửa và phân quyền. Tuy nhiên, trải nghiệm danh sách còn thiên về dữ liệu kỹ thuật: bảng nhân viên có nhiều cột, bộ lọc hợp đồng yêu cầu nhập mã, và bảng dùng chung hiển thị chọn nhiều dòng dù chưa có thao tác hàng loạt. Ngoài ra có nhãn tiếng Việt bị lỗi ký tự trong một nhánh giao diện dùng chung cũ.

**Hướng xử lý:** giữ nguyên URL và quyền hiện có; gom các màn hình Nhân sự vào một trang trung tâm dạng thẻ, đồng thời làm gọn danh sách/bộ lọc và loại bỏ điều khiển không có hành động tương ứng.

**Tình trạng triển khai:** đã áp dụng các cải tiến UX trong báo cáo, gồm trang trung tâm Nhân sự dạng thẻ, danh sách nhân viên gọn hơn, bộ lọc hợp đồng dễ hiểu hơn, bỏ các điều khiển không có hành động tương ứng và dọn nhánh giao diện dùng chung cũ cho Nhân viên/Hợp đồng.

## Phát hiện và hướng xử lý

| Ưu tiên | Phát hiện                                                                                                                                                                                                                                   | Bằng chứng                                                                                                            | Hướng xử lý                                                                                                                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1      | Danh sách nhân viên trước đây hiển thị 14 cột, gồm ngày sinh, nơi sinh, CCCD, ngày/nơi cấp, email và số điện thoại. Bảng rộng, khó quét nhanh và khó dùng trên màn hình nhỏ; dữ liệu định danh cũng không cần thiết ở chế độ xem tổng quan. | [EmployeeListView.vue](../src/views/employees/EmployeeListView.vue)                                                   | Đã rút bảng còn mã, họ tên, bộ phận, chức vụ, ngày vào làm và trạng thái. CSV vẫn xuất đủ các cột thông tin ban đầu để không mất dữ liệu xuất.                                                                                                    |
| P1      | Bộ lọc hợp đồng trước đây có bảy trường cùng xuất hiện, trong đó loại hợp đồng, chức vụ và trạng thái được nhập bằng mã kỹ thuật; nhãn “Mã trạng thái” không thân thiện với người dùng nghiệp vụ.                                           | [ContractListView.vue](../src/views/contracts/ContractListView.vue)                                                   | Đã đưa từ khóa, trạng thái và thời hạn lên bộ lọc chính; mã nhân viên, loại hợp đồng và chức vụ nằm trong bộ lọc nâng cao. Loại hợp đồng/chức vụ dùng nhãn danh mục, trạng thái dùng nhãn tiếng Việt; vẫn giữ kiểm tra khoảng ngày và xóa bộ lọc. |
| P1      | Nhánh giao diện dùng chung cũ có nhãn tiếng Việt lỗi và xử lý riêng cho Nhân viên/Hợp đồng, trong khi router dùng các view chuyên biệt và không có wrapper nào gọi `ModuleListView` cho hai module này.                                     | [ModuleListView.vue](../src/views/shared/ModuleListView.vue)                                                          | Đã sửa nội dung tiếng Việt lỗi và gỡ các nhánh inspector/KPI/bộ lọc cũ không còn điểm truy cập; giữ `ModuleListView` cho các module khác đang sử dụng.                                                                                            |
| P2      | Danh sách nhân viên từng truyền menu ngữ cảnh gồm năm hành động nhưng tất cả đều `disabled`.                                                                                                                                                | [EmployeeListView.vue](../src/views/employees/EmployeeListView.vue)                                                   | Đã bỏ menu không khả dụng.                                                                                                                                                                                                                        |
| P2      | `AppDataTable` từng luôn hiển thị chọn nhiều dòng và số dòng đã chọn, nhưng không có thao tác hàng loạt nào sử dụng trạng thái đó.                                                                                                          | [AppDataTable.vue](../src/components/common/AppDataTable.vue)                                                         | Đã bỏ chọn nhiều dòng, menu ngữ cảnh không còn consumer và CSS/nhãn chỉ phục vụ lựa chọn.                                                                                                                                                         |
| P2      | Menu trái trước đây liệt kê riêng các mục Nhân sự; người dùng phải tự tìm chức năng trong danh sách dài.                                                                                                                                    | [AppSidebar.vue](../src/components/layout/AppSidebar.vue), [PeopleHubView.vue](../src/views/people/PeopleHubView.vue) | Đã gom các mục có quyền truy cập vào trang thẻ, phân nhóm nghiệp vụ, cơ cấu tổ chức và danh mục. Thẻ Hợp đồng sắp hết hạn vẫn giữ đường dẫn riêng; tất cả URL cũ và phân quyền module được giữ nguyên.                                            |
| P3      | Khi mở danh sách hợp đồng, thống kê gọi ba truy vấn danh sách và một truy vấn hợp đồng sắp hết hạn, độc lập với truy vấn trang hiện tại.                                                                                                    | [ContractListView.vue](../src/views/contracts/ContractListView.vue)                                                   | Chưa tối ưu vì service hiện có không cung cấp endpoint thống kê tổng hợp. Cần đo tải và phối hợp bổ sung API phía máy chủ trước khi thay đổi KPI.                                                                                                 |

## Điểm đang làm tốt

- Hai module có đường dẫn riêng, thông tin tạo/sửa và kiểm soát quyền theo thao tác; có thể cải thiện UI mà không cần phá vỡ URL hiện tại.
- Danh sách nhân viên đã debounce tìm kiếm và hủy bỏ kết quả tải cũ; danh sách hợp đồng kiểm tra khoảng ngày và có thể tải lại lỗi thống kê.
- KPI hợp đồng có bố cục thích ứng theo kích thước màn hình.
- Hồ sơ nhân viên đã chia các nhóm thông tin bằng thẻ, phù hợp để mở rộng liên kết sang hợp đồng.

## Việc còn lại

- Đo tải thống kê hợp đồng và phối hợp backend nếu cần endpoint tổng hợp; chưa xóa KPI hoặc giảm số liệu hiển thị khi chưa có API thay thế.
- Kiểm tra trực quan trên môi trường có dữ liệu và các vai trò quyền khác nhau.

## Kiểm thử và giới hạn

Đường dẫn danh sách/tạo/sửa hiện có được giữ lại; trang trung tâm chỉ thay đổi cách đi tới các module. Bộ lọc loại hợp đồng và chức vụ dùng nhãn từ danh mục API; khi không tải được danh mục, lỗi được thông báo và các bộ lọc từ khóa/trạng thái/thời hạn vẫn dùng được. Việc tối ưu truy vấn KPI được để lại cho đến khi có API tổng hợp và số liệu tải thực tế.

Build thành công. Test định tuyến và đồng bộ locale đạt 7/7. Test toàn bộ hiện có 518 test đạt và 12 test thất bại ở các suite tuyển dụng và attendance-sync, không nằm trong phần mã thay đổi. Lint toàn repo bị chặn bởi các lỗi trong `.tmp/annual-leave-build` đã có sẵn; lint riêng các file thay đổi không có lỗi, chỉ còn cảnh báo định dạng trong một số template.
