# Lịch làm việc: phân công thủ công theo tuần

## Sử dụng

Mở **Lịch làm việc → Phân công ca → Phân công ca bằng tay**. Chọn bộ phận và một ngày trong tuần; bảng luôn hiển thị từ thứ Hai đến Chủ nhật, gồm toàn bộ nhân viên của bộ phận kể cả nhân viên đã được xếp đủ ca hoặc chưa có ca nào.

- Chọn ca trực tiếp trong từng ô dạng bảng tính. Ca lấy từ `caLamViec(maBoPhan: ...)` thông qua service danh mục hiện có; mã DO000 được giữ trong danh sách như lựa chọn nghỉ ca dù thuộc loại ca thông thường bị loại khỏi danh sách.
- Mỗi nhân viên được phân công tối đa 6 ngày làm việc trong tuần. Khi chọn đủ 6 ngày, nếu còn một ô mới chưa phân công, hệ thống tự chọn DO000 cho ngày còn lại. Lịch quá 6 ngày bị từ chối ngay trên giao diện; ngày nghỉ DO000 không tính là ngày làm việc.
- Nếu **mã ca** kết thúc bằng `XX`, hộp chọn giờ mở ra. Chỉ nhập giờ bắt đầu; giờ kết thúc bằng giờ bắt đầu cộng 8 tiếng, kể cả qua ngày/tháng/năm.
- Ô đã thay đổi có nền cam, giờ cụ thể và nút hoàn tác. Tìm kiếm không xóa các thay đổi ở nhân viên đang ẩn.
- Nhấn **Xác nhận lưu ca**, kiểm tra bộ phận, tuần và số thêm mới/cập nhật, rồi nhấn **Lưu phân công** để gửi API.
- Đổi tuần/bộ phận hoặc đóng khi có bản nháp sẽ yêu cầu xác nhận bỏ thay đổi. Không cho gửi nhiều lần trong khi đang lưu. Lỗi lưu giữ nguyên bản nháp; tải lại thất bại sau lưu thành công chỉ cho tải lại, không gửi lại lô cũ.

## Tích hợp

- Component mới: `src/components/schedules/dialogs/ScheduleManualDialog.vue`, stylesheet riêng; dùng Dialog/AppButton, quyền và i18n hiện có.
- `src/utils/schedule-manual.ts`: tuần, mô hình ô, tính giờ, phân biệt ID và tạo payload.
- `src/services/modules/schedule-manual.service.ts`: `phanCongCaManual(danhSach: [...])`, nhận `tongSo`, `soThemMoi`, `soCapNhat`. Danh sách chỉ gồm các ô thay đổi; ô mới có `id: null`, ô sửa giữ ID và mã chức vụ/bộ phận đã tải. Literal số nguyên giữ nguyên ID dạng chuỗi bigint khi gửi GraphQL.
- `ngayLamViec` là ngày ISO cho DateOnly; hai thời điểm là DateTime ký hiệu `Z` giữ nguyên giờ hiển thị theo quy ước wall-clock datetime2 của backend hiện tại. Đã kiểm chứng bằng HotChocolate 16.6.6 cài sẵn: gửi `08:00+07:00` bị bind thành `01:00Z`, còn `08:00Z` giữ `08:00`; do đó không gửi offset +07 cho hai trường thời gian của mutation manual. Đây là cách mã hóa tương thích API hiện tại, không phải chuyển giờ người dùng nhập sang UTC. Ca qua đêm có ngày kết thúc thực tế ở hôm sau. Ca nghỉ DO000 có cấu hình 00:00–00:00 được giữ nguyên, không tự biến thành 8 giờ làm.
- API `phanCongCa` tải ca thật của tuần/tháng, không lấy từ localStorage. Nhân viên có phân công vẫn hiện trên lịch nếu API “nhân viên chưa xếp ca” không trả về họ. Nếu có nhiều phân công trong cùng ngày, lịch hiển thị đầy đủ từng ca; bảng nhập tay giữ ô đó chỉ xem để tránh chọn nhầm ID.
- Sau lưu hàng loạt giữ nguyên tuần/tháng và bộ phận. Sau phân ca hành chính cho toàn bộ bộ phận, lịch chuyển sang tháng đã chọn, bỏ bộ lọc bộ phận cũ và tải lại đầy đủ dữ liệu. Sau lưu manual, lịch bên ngoài chuyển đến tuần vừa lưu và tải lại dữ liệu.
- Nhãn mới và lỗi nghiệp vụ manual nằm trong `src/locales/{vi,en,fr}/common.json`, nhóm `scheduleManual`.

## Quyền và quy tắc giữ nguyên

Quyền riêng `schedules/manual` dành cho HOD và các vai trò quản lý Admin/Owner/HR Manager hiện có. Không cấp thêm quyền create/edit/bulk cho HOD hoặc quyền manual cho Staff/HR Staff. Backend vẫn xác thực và kiểm tra nghiệp vụ khi lưu; danh sách bộ phận/nhân viên dùng API hiện có, không tạo cơ chế phân quyền bộ phận mới ở frontend.

Giữ các ngày quá khứ, dữ liệu nghỉ phép, trạng thái ngoài 1/2 và ca bị khóa của nguồn khác ở chế độ chỉ xem. Ngoại lệ nguồn **M** trạng thái **1/2**: backend manual tự gán `IsLocked = true` để đánh dấu lịch cố định (`ManualAssignmentConstants.FixedSchedule`), đồng thời cho phép sửa qua API manual. Các ca này vẫn sửa lại được theo ID sau khi tải lại.

Không thêm API backend, không thay đổi luồng đổi ca/nghỉ phép hoặc cấu trúc router/module. Các file người dùng đang sửa ở module khác được giữ nguyên.

## Kiểm tra thủ công trên môi trường có dữ liệu

1. Với HOD hoặc quản lý, mở dialog ở bộ phận có cả nhân viên đã có ca và chưa có ca. Kiểm tra đủ 7 ô mỗi nhân viên, mã và giờ khớp dữ liệu API.
2. Thêm một ô trống và sửa một ô hiện có; xác nhận request có một ID null, một ID cũ, đúng mã chức vụ/bộ phận. Hủy bước xác nhận phải không gửi mutation.
3. Chọn ca có mã kết thúc bằng XX bắt đầu 21:30, kiểm tra kết thúc 05:30 hôm sau. Hủy chọn giờ phải giữ nguyên ca trước đó.
4. Chọn 6 ca làm việc trong một tuần; kiểm tra ô trống còn lại tự chọn DO000 và thao tác chọn ngày làm thứ 7 bị từ chối.
5. Thử đổi tuần/bộ phận rồi hủy bỏ thay đổi: giá trị điều khiển, lịch và bản nháp phải giữ nguyên. Thử tìm kiếm, hoàn tác từng ô và đóng khi đang tải.
6. Lưu, tải lại và chỉnh sửa tiếp ca manual mới lưu; kiểm tra ID vẫn được dùng để cập nhật. Thử lỗi trùng ca/chồng giờ từ server và kiểm tra thông báo đã dịch, bản nháp còn nguyên.
7. Phân ca hành chính cho một tháng tương lai và tạo ca xoay hàng loạt cho tuần tương lai: lịch phải hiển thị ngay đúng phạm vi vừa chọn, không quay về tuần hiện tại.
8. Kiểm tra desktop/tablet/mobile: cuộn ngang trong bảng, tiêu đề ngày/cột nhân viên cố định; bàn phím Tab chọn được từng ô và các nút, dialog không vượt viewport. Đổi ngôn ngữ Việt/Anh/Pháp.

Chưa thực hiện thao tác ghi lên API thật hoặc kiểm tra trực quan trong trình duyệt ở phiên này. Các kiểm thử tự động dùng mock API và có kiểm tra render SSR của lịch.

## Kết quả xác minh

- 16 file kiểm thử liên quan, **108 kiểm thử đạt**: lịch cũ, đổi ca, phân công hành chính/xoay ca, API manual, mô hình ô, ca qua đêm, ID, xác nhận lưu, lỗi mạng, tải dữ liệu cũ, hủy chuyển bộ phận/tuần và quyền HOD.
- `vue-tsc --noEmit`: đạt.
- ESLint các file mới và phần tích hợp khác: đạt. Khi kiểm tra cả `ScheduleListView.vue`, vẫn có hai lỗi đã có trước thay đổi này: biến `reports` và hàm `drillReport` chưa sử dụng trong phần báo cáo. Không xóa nghiệp vụ báo cáo ngoài phạm vi.
- Vite production build: đạt; output cuối ở `.tmp/manual-scheduling-release-build`, không ghi đè `dist`. Còn cảnh báo có sẵn về chunk lớn và refresh-token được import cả tĩnh lẫn động.
- Kiểm chứng DateTime dùng DLL HotChocolate backend hiện có, executor cô lập trong `.tmp/manual-time-probe`, không kết nối database: `08:00+07:00 → 01:00Z`, `08:00Z → 08:00Z`, `00:00+07:00 → 17:00Z hôm trước`. Payload manual dùng `Z` giữ nguyên giờ theo hợp đồng wall-clock hiện tại.
