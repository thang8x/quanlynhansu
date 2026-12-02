# Audit Notification trước triển khai — 05/11/2026

Đã đọc tài liệu Implementation.md, Procedures.sql và schema SQL được đính kèm; giữ bản tham chiếu trong thư mục Reference. Các chỉ thị trong tài liệu được dùng làm đặc tả triển khai theo yêu cầu người dùng. Không thực thi script nguồn trên database nghiệp vụ.

## Inventory

| Hạng mục | Hiện có / xác minh | Tái sử dụng và thay đổi |
| --- | --- | --- |
| Startup, DI, API | Program.cs; .NET 8; GraphQL và controller REST export | Giữ nguyên endpoint cũ. Thêm module REST /api/notifications, DI và rate limiter chỉ cho controller mới. |
| Auth | JWT Bearer, role 0/3/4/5, claim permission, MaNhanVien, MaBoPhan | Thêm permission Notification; kiểm tra scope ở service và SQL. Không đổi phát hành token. |
| ADO.NET | IDbHelper/DbHelper; Microsoft.Data.SqlClient; UnitOfWorks | Dùng factory hiện có, stored procedures có tham số kiểu/size rõ; truyền cùng connection/transaction khi publish. |
| SQL mapper | DataReaderExtensions có setter cache | Tái sử dụng; chỉ chuẩn hóa DateTime UTC của Notification, giữ giờ ca nghiệp vụ nguyên trạng. |
| Worker | Workers/AttendanceImportWorker.cs; chưa thấy Hangfire/Quartz đăng ký | Tạo BackgroundService riêng, singleton resolve scoped dispatcher qua IServiceScopeFactory. |
| SMTP / Notification | Chưa có code SMTP, provider, outbox repository hay controller tương ứng | Thêm MailKit 4.18.2, provider interface và module mới, không tạo ứng dụng/project mới. |
| NhanVien | Email nvarchar(100), MaNhanVien char(6) qua sys.columns | Lấy người nhận từ các nhân viên được phân ca; không nhận mảng email từ FE cho publish. Không thêm FK nhân sự. |
| PhanCongCa | Có API duyệt tuần, xác nhận, khóa; chưa có publication/version | DuyetPhanCongCaTheoTuanAsync + XepCa_ApproveWeeklySchedules.sql đặt IsLocked=1, loại trừ ca hành chính loại 1/ký hiệu D. Giữ nguyên. |
| 5 bảng Notification | Tồn tại: CauHinh 17, Mau 10, DotGui 18, Outbox 27, LichSu 11 cột | Tên, kiểu, chiều dài, scale, nullability và identity khớp schema cung cấp. RowVersion có metadata tên timestamp, là synonym SQL của rowversion. |
| PK/FK/index | Đã đọc sys.indexes/index_columns và sys.foreign_keys | PK Id; Outbox.DotGuiId → DotGui.Id; Outbox.MauId → Mau.Id; LichSu.OutboxId → Outbox.Id đúng schema. Không FK tới NhanVien. |
| 11 SpThongBao_* | Đã đọc sys.sql_modules | Cả 11 nội dung/tham số khớp nguồn sau chuẩn hóa comment, khoảng trắng và dạng CREATE/ALTER. Không phải so byte vì SQL Server lưu định nghĩa CREATE. |
| RCSI | is_read_committed_snapshot_on=false | Giữ các hint READPAST/READCOMMITTEDLOCK/UPDLOCK của source; không đổi tùy chọn DB. |
| Publication | Không có bảng/ID phát hành trong inventory | Người dùng chọn bước phát hành riêng. Đề xuất migration 002 và command riêng, không biến duyệt ca thành phát hành. |

Bằng chứng metadata đầy đủ: live-schema.json. Snapshot chỉ chứa metadata/định nghĩa procedure, không chứa dữ liệu nhân viên hoặc giá trị secret.

## Khoảng trống nguồn và sửa đổi có chủ đích

- ClaimBatch gốc không lọc kênh. Migration 001 thêm @MaKenh mặc định EMAIL, V1 từ chối kênh khác và lọc EMAIL; Gmail worker không claim Zalo/SMS.
- Complete gốc fence WorkerId/SoLanThu nhưng chưa kiểm LockedUntil. Bổ sung LockedUntil > SYSUTCDATETIME để từ chối completion hết lease.
- Recover gốc đã chuyển UNKNOWN, phù hợp nguyên tắc không gửi lại mơ hồ. Giữ chính sách, giới hạn recovery EMAIL.
- Retry/Cancel gốc chưa lưu đầy đủ actor/reason audit. Thêm transaction và history; caller SQL cũ cần truyền reason/actor mới.
- DanhSach gốc COUNT_BIG OVER mất tổng khi trang rỗng và không có scope bộ phận. V2 trả hai result set (items, count), thêm @MaBoPhan; không trả body/payload vào danh sách.
- LichSu gốc không phân trang. V2 bổ sung @Page/@PageSize mặc định, giới hạn 200.
- CancelSuperseded gốc chỉ cập nhật trạng thái. V2 thêm history cùng transaction, chỉ hủy PENDING, giữ nguyên SENT/PROCESSING/UNKNOWN.
- Enqueue gốc chỉ so khóa. V2 đối chiếu recipient, template, batch, payload và nội dung/reference/version khi replay để phát hiện cùng key nhưng khác snapshot.
- ThongKe V2 đối chiếu counters/trạng thái đợt với outbox khi @UpdateCounters=1. API statistics và cuối cycle cập nhật theo batch, không scan thống kê sau từng email.
- Thêm helper stored procedures có tên rõ cho config, templates, scope, ready và rendered snapshot; không âm thầm ghi SQL ad-hoc thay thế 11 SP.
- Thêm ThongBaoQuanTriAudit cho thay đổi cấu hình/version mẫu; ThongBaoEmailSnapshot lưu nội dung đã render của outbox chỉ có MauId/PayloadJson. Retry không render lại mẫu mới.
- Migration 002 thêm series/version/snapshot ca. Snapshot ca có PK (VersionId,MaNhanVien,NgayLamViec,Id), đọc riêng nhân viên bằng index thay vì parse toàn bộ JSON lịch.

## Quyết định nghiệp vụ phát hành

Người dùng xác nhận dùng bước phát hành riêng. API mới yêu cầu NOTIFICATION_SEND và scope bộ phận. Dùng IsLocked=1 theo luồng duyệt tuần hiện hữu, cùng ngoại lệ ca hành chính nghỉ (LoaiHinhLamViec=1, KyHieuCa=D). Không chỉnh TrangThai/IsLocked của lịch khi phát hành. Lịch hủy không được đưa vào snapshot. Một request bao phủ tối đa 31 ngày, 1.000 nhân viên, 31.000 bản ghi lịch; quá giới hạn trả lỗi và rollback, không cắt bớt dữ liệu.

Bản phát hành theo (bộ phận, từ ngày, đến ngày) có ID series ổn định; version tăng trong transaction. RequestId được hash với actor để replay an toàn. Người nhận là snapshot từ nhân viên có lịch; thiếu/sai email được lưu skip reason. Snapshot lịch không có FK tới lịch gốc, giữ lịch sử khi lịch làm việc đổi. Cấu trúc mới chỉ nằm trong migration để review, chưa được tạo trong HRMS.

## Ranh giới kiểm chứng

Đã kiểm tra SQL schema/procedures hiện tại bằng SELECT metadata. Mọi DDL/DML test dùng instance LocalDB CodexHrmsNotify_GUID riêng, không chạy trên HRMS. Không gửi Gmail thật, không chứng minh khả năng đăng nhập tài khoản Gmail cụ thể hoặc inbox delivery. Không có frontend trong phạm vi task; ScheduleBaseUrl phải trỏ tới trang đăng nhập của HRMS, FE dùng API snapshot có phân quyền.

Các cảnh báo nullable/DTO hiện hữu của project không được sửa ngoài phạm vi. Cần deploy phối hợp ứng dụng/procedure V2, cấp EXECUTE cho service account, xác nhận IsLocked là quy trình duyệt đang vận hành, cấu hình URL/secret và thực hiện gửi thử chủ động bởi admin trước khi bật production.
