# Thiết lập phí phục vụ trong kỳ

## Phân bổ phí phục vụ

Trang `/service-charge` tải master theo tháng/năm hiện tại (múi giờ Việt Nam),
hiển thị cảnh báo nếu chưa có master, hoặc tải danh sách đã phân bổ theo master hiện tại.
Nút **Phân bổ phí phục vụ** gọi `phanBoServiceCharge` với `serviceChargeId = master.id`,
`kyChamCongId = master.kyLuong`, `trangThaiSCDuocTinh = master.trangThai`.
Tên `kyChamCongId` là tên tham số cũ của procedure, giá trị kỳ lương đã được xác nhận.
Backend tự ghi người thực hiện từ phiên đăng nhập.
Khi `data.result = 1`, hiển thị thông báo procedure và tải lại trang đầu danh sách.
Lỗi procedure giữ nguyên output để hiển thị; lỗi tải lại danh sách có nút thử lại riêng.
Danh sách đọc từ view backend và phân trang phía server.

Tab **Dự toán Service Charge** trong workspace kỳ lương dùng cùng component
`ServiceChargeWorkspace.vue` với trang `/service-charge`. Tab truyền tháng kỳ lương đang mở
và Id kỳ lương cho component; trang độc lập dùng tháng hiện tại.
Component được nạp khi kỳ lương đã có, nên chuyển giữa các mục thiết lập không quay về dữ liệu mẫu.

## Thiết lập quỹ

Trong workspace kỳ lương, chọn **Thiết lập kỳ lương → Dự toán Service Charge**,
sau đó bấm **Thiết lập phí phục vụ trong kỳ**. Kỳ lương phải được tạo trước.

Form nhập hai giá trị VND: quỹ kỳ trước chuyển sang và quỹ phí phục vụ trong kỳ.
Số tiền dùng dấu phân cách theo tiếng Việt, tối đa hai chữ số thập phân.
Để trống tương ứng với `null`; nhập 0 để ghi nhận quỹ bằng không.

Khi mở form, ứng dụng gọi `thongTinServiceCharge(kyLuong)` với Id kỳ lương đang chọn:

- Thành công và `data: null`: lưu bằng `createServiceCharge`.
- Có cấu hình: điền dữ liệu đã lưu, lưu bằng `updateServiceCharge`.
- Lỗi tải: hiển thị thông báo và nút thử lại, khóa thao tác lưu.
- Trạng thái `COMPLETE`: hiển thị dữ liệu, khóa chỉnh sửa.

Form lấy kỳ lương từ màn hình hiện tại. Tháng/năm do backend xác định từ kỳ lương liên kết.
Không sử dụng dữ liệu local để quyết định cấu hình đã tồn tại hay chưa.
Sau khi lưu thành công, màn hình tải lại master và kết quả phân bổ hiện có từ API.
Để tính lại theo quỹ mới, bấm **Phân bổ phí phục vụ**.
Tab Service Charge không còn nhập hệ số mẫu, tính phân bổ trên trình duyệt hoặc lưu dự toán mẫu.

Frontend cần chạy cùng phiên bản backend có query `thongTinServiceCharge` mới bổ sung.
Schema và các operation nằm trong repository API tại `Docs/ServiceCharge.schema.graphql`
và `Docs/ServiceCharge.operations.graphql`.

Kiểm thử: `npx vitest run src/services/modules/service-charge.service.test.ts src/views/payroll/PayrollSetupPanel.test.ts`.
