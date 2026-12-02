# Tạo lịch hành chính: nghiệp vụ C#

API `createLichHanhChinh(thang, nam)` giữ contract GraphQL và transaction hiện có.

`Common/AdministrativeMonthPlanner.cs` xử lý:

- Chọn công việc hiện hành có Id lớn nhất của từng nhân viên, kiểm tra trạng thái và ngày nghỉ việc.
- Chọn ca active, LoaiHinhLamViec=1, KyHieuCa=D; ưu tiên đúng bộ phận rồi mã ca nhỏ nhất. Giữ MaCa thực tế như 01DAI.
- Duyệt thứ Hai đến thứ Sáu trong tháng.
- Ghép ngày làm việc với GioBatDau/GioKetThuc bằng DateTime cộng TimeSpan, Kind=Unspecified. Không chuyển UTC. QuaNgay=true thì cộng một ngày vào ngày kết thúc.
- Đánh dấu MaLoaiNghiPhep=PH000 trong khoảng ngày lễ, tính cả hai đầu mút. Giữ ToanCa=true theo luồng cũ.
- Kiểm tra giờ thiếu/sai, ca dài quá 24 giờ, lịch trùng ngày và khoảng ca giao nhau; bỏ qua lịch đã hủy TrangThai=5.
- Trả lỗi từng dòng, chỉ ghi các dòng hợp lệ.

`Repositories/XepCa/XepCaAdministrativeMonthData.cs` đọc dữ liệu trong transaction, gọi planner và insert từng dòng hợp lệ bằng tham số ADO.NET có kiểu dữ liệu cụ thể. Mỗi dòng lấy ID từ sequence hiện có qua OUTPUT INSERTED.Id. Lỗi SQL gây rollback toàn transaction tại service; lỗi nghiệp vụ từng dòng vẫn dùng kết quả tổng hợp hiện có.

Các file SQL chỉ CRUD:

- XepCa_AdministrativeEmployees.sql: SELECT nhân viên và công việc hiện hành.
- XepCa_AdministrativeShifts.sql: SELECT danh mục ca.
- XepCa_AdministrativeHolidays.sql: SELECT ngày lễ trong tháng.
- XepCa_AdministrativeSchedules.sql: SELECT lịch có ngày làm việc hoặc khoảng giờ giao tháng, giữ UPDLOCK/HOLDLOCK để chống tạo lịch đồng thời.
- XepCa_AssignAdministrativeMonth.sql: INSERT duy nhất, nhận thời gian đã tính từ C#. Không bảng tạm, vòng lặp, phân loại hay kiểm tra nghiệp vụ SQL.

Giữ TrangThai=2, NguonPhanCong=2, GioCongChuan=8, HeSoCa=1 và IsLocked=true theo nghiệp vụ cũ. Không đổi schema hoặc tự cập nhật các dòng 01:00–10:00 đã tồn tại. API tạo lịch báo trùng nếu gọi lại cho ngày đã có lịch.

Mã lỗi giờ ca: LichHanhChinhConstants.InvalidTime (ADMINISTRATIVE_SHIFT_TIME_INVALID); các mã trùng ngày và trùng giờ giữ giá trị cũ để tương thích FE.

Kiểm thử: `dotnet run --project Tests/XepCaChecks -- --administrative-time-checks`.
Kiểm thử tích hợp SQL: `dotnet run --project Tests/XepCaChecks -- --sql-integration` (cần kết nối database hoạt động).
