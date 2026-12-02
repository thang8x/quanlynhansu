# Notification Email HRMS V1

Triển khai vào project HRMS hiện hữu bằng ADO.NET + stored procedures + MailKit + BackgroundService. Audit/schema đối chiếu ở [Audit.md](Audit.md); bản tài liệu và SQL nguồn giữ trong Reference. Email mặc định tắt; không migration hoặc SMTP khi startup.

## Luồng

```mermaid
flowchart LR
 A[Admin hoặc HOD phát hành riêng] --> B[Transaction: series/version + snapshot lịch/người nhận]
 B --> C[Render an toàn + enqueue theo lô + hủy bản cũ PENDING]
 C --> D[Commit]
 D --> E[Worker claim EMAIL từng dòng]
 E --> F[Snapshot nội dung cố định]
 F --> G[Gmail SMTP ngoài transaction]
 G --> H[Complete có fence + audit]
```

```mermaid
stateDiagram-v2
 PENDING --> PROCESSING: atomic claim
 PROCESSING --> SENT: SMTP chấp nhận
 PROCESSING --> PENDING: lỗi tạm thời xác định, còn lượt retry
 PROCESSING --> FAILED: lỗi vĩnh viễn hoặc hết retry
 PROCESSING --> UNKNOWN: mơ hồ hoặc lease hết hạn
 UNKNOWN --> SENT: admin xác minh đã chấp nhận
 UNKNOWN --> FAILED: admin xác minh không chấp nhận
 FAILED --> PENDING: retry có actor và lý do
 PENDING --> CANCELLED: hủy hoặc phiên bản mới
 FAILED --> CANCELLED: hủy có lý do
```

SENT chỉ nghĩa SMTP đã chấp nhận, không chứng minh vào inbox/đã đọc. Mime Message-Id dùng tương quan, không phải biên nhận. UNKNOWN không tự retry. MaxRetry=3 tương ứng tối đa 4 attempts (lần đầu + 3 retry). Manual retry reset budget nhưng giữ history.

## REST contract

Mọi endpoint dùng JWT Bearer và response ActionResults: {isResults,message,data}. Validation model theo convention MVC hiện có. Lỗi service: VALIDATION_ERROR (400), FORBIDDEN (403), NOT_FOUND (404), CONFLICT (409), PROVIDER_UNAVAILABLE (503). Lỗi nội bộ không trả exception/SQL text. HTTP 401/403 do middleware và 429 do rate limiter có thể không chứa envelope.

| Method/path dưới /api/notifications | Permission | Input/kết quả |
| --- | --- | --- |
| GET / | NOTIFICATION_VIEW | TrangThai, MaKenh, MaNhanVien, DotGuiId, Page=1, PageSize=50 (1–200). items + totalRecords |
| GET /{id}/history | NOTIFICATION_VIEW | page/pageSize; history theo StartedAt DESC, Id DESC |
| GET /batches/{id}/stats | NOTIFICATION_VIEW | Counters và trạng thái đợt từ outbox; refresh counters dẫn xuất |
| POST /email/test | NOTIFICATION_CONFIG | {to,requestId}; 202 với OutboxId/Accepted, enqueue bất đồng bộ tới allowlist |
| POST /{id}/retry | NOTIFICATION_RETRY | {reason}; chỉ FAILED, audit actor/lý do |
| POST /{id}/cancel | NOTIFICATION_SEND | {reason}; chỉ PENDING/FAILED |
| POST /{id}/resolve-unknown | NOTIFICATION_CONFIG | {resolution:SENT hoặc FAILED,reason,providerMessageId?}; chỉ UNKNOWN |
| GET /config | NOTIFICATION_CONFIG | Danh sách cấu hình kênh; có thể lọc `maKenh` |
| GET /config/{id} | NOTIFICATION_CONFIG | Chi tiết cấu hình theo Id |
| POST /config | NOTIFICATION_CONFIG | Tạo cấu hình theo schema `ThongBaoCauHinh` |
| PUT /config/{id} | NOTIFICATION_CONFIG | Cập nhật đầy đủ; bắt buộc `expectedRowVersion` lấy từ GET |
| DELETE /config/{id} | NOTIFICATION_CONFIG | Xóa cấu hình và ghi audit |
| GET /config/email | NOTIFICATION_CONFIG | globalEnabled + configuration; rowVersion Base64, không secret/reference |
| PUT /config/email | NOTIFICATION_CONFIG | SenderEmail, SenderName, BatchSize, MaxRetry, DelayBetweenMessagesMs, IsEnabled, ExpectedRowVersion |
| GET /templates | NOTIFICATION_TEMPLATE_EDIT | page/pageSize; metadata, không tải toàn bộ HTML |
| GET /templates/{id} | NOTIFICATION_TEMPLATE_EDIT | Nội dung/version cụ thể |
| POST /templates | NOTIFICATION_TEMPLATE_EDIT | {maMau,tenMau,tieuDe,noiDung}; tạo version mới, trả 201 |
| PUT /templates/{id} | NOTIFICATION_TEMPLATE_EDIT | Tạo version mới cho mã mẫu hiện tại, trả 201 |
| DELETE /templates/{id} | NOTIFICATION_TEMPLATE_EDIT | Soft-delete version bằng IsActive=false; giữ lịch sử/outbox |
| POST /preview | NOTIFICATION_SEND | {mauId,variables}; render HTML, không SMTP |
| POST /attendance/publications | NOTIFICATION_SEND | {maBoPhan,tuNgay,denNgay,mauId,requestId}; trả series ID, version, batch ID, counts và replay |
| GET /attendance/publications/{id}/versions/{version} | NOTIFICATION_VIEW | Metadata và snapshot ca theo scope; nhân viên không thấy tổng người nhận/batch ID hoặc ca của người khác |

Admin role 0 có tất cả permission; HR role 3 mặc định VIEW/SEND/RETRY, config/templates cần grant cụ thể. HOD role 4 mặc định xem bộ phận trong MaBoPhan; staff role 5 mặc định xem chính MaNhanVien. Các quyền còn lại có thể cấp qua claim permission. NOTIFICATION_ALL_DEPARTMENTS là grant scope toàn bộ, không thay permission nghiệp vụ. HOD phát hành cần NOTIFICATION_SEND; backend kiểm lại scope và tự xác định người nhận. Employee không được xem thống kê cả đợt. Không nhận danh sách email từ FE cho phát hành.

Rate limit per authenticated user/per replica: test 3/phút, các route notification khác 60/phút. Request body tối đa 1 MiB. Mỗi replica gửi tuần tự một SMTP message; điều phối tổng quota tài khoản khi chạy nhiều replica là trách nhiệm vận hành, không có giả định quota cố định/ngày.

## Cấu hình môi trường và bật tính năng

Không lưu App Password vào appsettings, SQL, logs hoặc payload API. Đặt qua secret store/biến môi trường Notification__Email__AppPassword. DB chỉ giữ tên reference cố định. Gmail provider cố định smtp.gmail.com:587 với STARTTLS; SenderEmail là tài khoản/alias được phép. Không có API đọc/ghi password.

Ví dụ phần cấu hình không bí mật (gắn vào cấu hình môi trường của ứng dụng):

```json
{
  "Notification": {
    "Email": {
      "Enabled": false,
      "TimeoutSeconds": 30,
      "LockSeconds": 120,
      "WorkerPollSeconds": 10,
      "ScheduleBaseUrl": "https://hrms.example.com/my-schedule",
      "AllowedLinkHosts": ["hrms.example.com"],
      "AllowedTestRecipients": ["hrms-ops@example.com"]
    }
  }
}
```

Có thể đặt Notification__Email__Enabled, Notification__Email__ScheduleBaseUrl, Notification__Email__AllowedLinkHosts__0, Notification__Email__AllowedTestRecipients__0 qua env. Options mặc định Enabled=false ngay cả khi không có section. Cả global Enabled và DB IsEnabled phải true để worker claim/gửi. Cho phép phát hành/enqueue khi email đang tắt; queue chờ đến khi vận hành bật gửi. PUT cấu hình lần đầu dùng expectedRowVersion=null; các lần sau lấy Base64 rowVersion từ GET để tránh lost update.

Ví dụ config.json (không có secret):

```json
{"senderEmail":"hrms@example.com","senderName":"HRMS","batchSize":20,"maxRetry":3,"delayBetweenMessagesMs":1000,"isEnabled":false,"expectedRowVersion":null}
```

```powershell
curl.exe -X PUT "https://localhost:5001/api/notifications/config/email" -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" --data-binary "@config.json"
```

Admin cấu hình secret ngoài source, allowlist và người gửi; review queue cũ rồi bật cờ theo môi trường và IsEnabled trong DB. Gửi thử chỉ do admin chủ động POST email/test tới địa chỉ trong allowlist. requestId giữ nguyên khi retry HTTP; replay trả cùng OutboxId, Accepted không phải trạng thái SMTP. Xem list/history để biết SENT/FAILED/UNKNOWN. Không có thư thử tự động khi khởi động hoặc chạy test.

Các truy vấn/mutation GraphQL cấu hình email và mẫu thông báo đã được thay bằng REST CRUD. Các thao tác CRUD đọc/ghi trực tiếp các bảng bằng SQL tham số, không gọi stored procedure. `SecretReference` là tên khóa trong secret/configuration provider, không phải secret value; API không đọc hoặc trả App Password. Cập nhật cấu hình dùng `expectedRowVersion`; stale token trả 409. Mẫu giữ version cũ, cập nhật tạo version mới; xóa là soft-delete để bảo toàn lịch sử/outbox. `/config/email` tiếp tục tồn tại để tương thích client cũ trong giai đoạn chuyển đổi.

## Mẫu HTML và phát hành

Mẫu dùng XHTML fragment an toàn: p/div/span, h1–h3, table/tr/td/th, danh sách, a, img, br/hr, b/i/strong/em…; không script, event handler, iframe, CSS tùy ý, namespace XML hoặc DTD. Thẻ rỗng cần đóng như `<br />`. Các href/src phải HTTPS, port mặc định, host khớp chính xác allowlist, không credentials. Text placeholder luôn encode, subject từ chối CR/LF; mỗi mẫu tối đa 100.000 ký tự. Preview variables tối đa 64 giá trị, mỗi giá trị 4.000 ký tự. Mẫu đã dùng không bị API chỉnh sửa, PUT tạo version mới.

Ví dụ template.json:

```json
{
  "maMau": "LICH_CONG",
  "tenMau": "Lịch làm việc",
  "tieuDe": "Lịch công tháng {{Thang}}/{{Nam}} - bản {{PhienBan}}",
  "noiDung": "<p>Xin chào {{HoTenNhanVien}}</p><p><a href=\"{{DuongDanLichCong}}\">Xem lịch làm việc</a></p>"
}
```

Lưu mẫu với PUT templates, lấy id trả về. Ví dụ publication.json:

```json
{"maBoPhan":"01","tuNgay":"2026-11-05","denNgay":"2026-11-11","mauId":1,"requestId":"publish-week-20261105-01"}
```

```powershell
curl.exe -X POST "https://localhost:5001/api/notifications/attendance/publications" -H "Authorization: Bearer <JWT>" -H "Content-Type: application/json" --data-binary "@publication.json"
```

Ngày nghiệp vụ dạng YYYY-MM-DD, gồm cả ngày đầu/cuối. Bước duyệt hiện tại giữ nguyên; publisher yêu cầu IsLocked=1, ngoại lệ ca hành chính nghỉ loại 1/ký hiệu D theo SQL duyệt tuần. Không tự coi duyệt là phát hành. Request tối đa 31 ngày, 1.000 người và 31.000 ca; tổng payload email giới hạn 8 MiB. Đổi requestId để phát hành phiên bản mới; gửi lại requestId cũ của cùng actor trả phiên bản cũ. Cùng key nhưng đổi bộ phận/kỳ/mẫu trả conflict.

Publication transaction lưu version/snapshot, render từ người nhận backend, insert outbox theo tập hợp và hủy thông báo bản cũ còn PENDING. Thiếu/sai email được lưu skip reason, không mượn email nhân viên khác. Không có SMTP trong transaction. Subject/HTML đã render cố định; outbox cũ chỉ có MauId/PayloadJson sẽ freeze nội dung vào ThongBaoEmailSnapshot trước SMTP, retry dùng bản freeze. Lịch thay đổi sau phát hành không thay snapshot cũ.

ScheduleBaseUrl cần trỏ tới FE có đăng nhập; link chỉ chứa publicationId/version. FE gọi GET snapshot, backend trả đúng nhân viên hoặc bộ phận được cấp quyền; không có URL công khai/token đọc lịch. Timestamps Notification/audit dùng UTC DateTime2(3), JSON UTC có Z. Ngày/giờ ca giữ nguyên nghĩa nghiệp vụ của PhanCongCa, không tự chuyển múi giờ các cột ca.

## Migration / rollback

Không tự chạy migration lúc startup. Ready gate trả 503/chặn claim nếu thiếu procedure V2.

1. Dừng hoặc tắt tất cả email worker/replica, chờ attempt đang chạy kết thúc; backup DB và định nghĩa SP hiện hành. Đối chiếu lại metadata nếu DB đã thay đổi sau audit.
2. Review và chạy Sql/Notifications/Migrations/001_NotificationRuntime.sql trong đúng DB HRMS: cập nhật 11 SP + helpers, thêm audit/snapshot nội dung. Một transaction, lỗi rollback toàn script.
3. Review/chạy 002_AttendancePublication.sql: thêm series, version, snapshot ca và 3 SP publish/read. Chỉ FK giữa bảng Notification mới/cũ; không FK nhân sự/phân công ca.
4. 003_OptionalQueueIndexes.sql là tùy chọn sau khi xem execution plan/IO và write overhead; không khẳng định tăng tốc production từ fixture nhỏ.
5. Deploy app, grant EXECUTE các SP cho service account, cấu hình URLs/secret/allowlist và kiểm thử staging; cuối cùng mới bật email.

Rollback: tắt worker và rollback app trước; chạy rollback 002, rollback 003 nếu đã áp dụng, rồi rollback 001. Các script giữ outbox/history/templates/config/publications/audit/snapshots. 001 khôi phục 11 procedure từ file nguồn và Ready=0; các helper được giữ nhưng runtime bị chặn. 002 chặn prepare publication, giữ lịch đã phát hành để tra cứu. Không DROP/TRUNCATE dữ liệu. Caller SQL ngoài ứng dụng cần phối hợp vì DanhSach đổi result sets, Retry/Cancel thêm actor/reason và ClaimBatch chỉ nhận EMAIL trong V1.

## Hiệu năng và giới hạn

- Phát hành dùng 5 SP calls cố định (ready, prepare, config, finish, cancel-superseded), ngoài begin/commit; không một query/nhân viên. O(số ca + tổng ký tự email), payload/memory có giới hạn và rollback toàn mảng khi vượt mức.
- Snapshot ca có composite PK bắt đầu VersionId/MaNhanVien; đọc lịch cá nhân bằng range seek và số ca cần trả, không parse JSON toàn bộ nhân viên.
- Danh sách items/count trong một round trip; trang rỗng vẫn giữ tổng. History/templates đều phân trang; template list bỏ HTML lớn.
- Claim 1 row mỗi lần để tránh bản ghi cuối batch hết lease khi gửi tuần tự. Tối đa 20 messages/cycle hoặc BatchSize nếu nhỏ hơn, có delay; LockSeconds >= TimeoutSeconds + 30. Không heartbeat vì attempt được giới hạn timeout.
- Complete fence WorkerId + ExpectedAttempt + lease; recover EMAIL hết lease thành UNKNOWN. SQL state + audit commit/rollback cùng nhau. Sau cycle reconcile theo đợt được chạm, tránh thống kê sau từng email.
- Retry exponential backoff + jitter, tối đa 86.400 giây, cùng giới hạn attempts của SP. Failure SMTP 4xx có phản hồi rõ được retry; disconnect/timeout trong Send mơ hồ UNKNOWN. QUIT lỗi sau phản hồi chấp nhận không đổi SENT.
- Chưa đo p95/tải thực, quota Gmail hoặc multi-replica tổng thể trên production. Cần execution plan, pool metrics, queue lag, số UNKNOWN và throughput SMTP khi vận hành.

## Kiểm thử và bàn giao

```powershell
dotnet build HrmsApi.csproj
dotnet run --project Tests/CommonChecks/CommonChecks.csproj -- --notifications
powershell -NoProfile -ExecutionPolicy Bypass -File Tests/CommonChecks/RunNotificationSqlChecks.ps1
```

Dùng project CommonChecks hiện có, không tạo project/ứng dụng mới. SQL suite bắt buộc instance LocalDB CodexHrmsNotify_GUID riêng, từ chối connection khác, dựng schema/SP nguồn và migration trong tempdb, dọn instance sau cùng. SMTP tests dùng fake provider; không gửi email thật. Test mô phỏng lease expiry/crash, không tuyên bố đã kiểm thử Gmail delivery hoặc chaos/restart production.

Kết quả test cuối và danh sách file nằm trong Handoff.json (được cập nhật sau QA). Phạm vi cần xác minh khi triển khai: Gmail App Password/tài khoản/alias thực tế, quyền EXECUTE service account, FE đăng nhập đọc snapshot, quy trình IsLocked đang dùng và execution plan/index/tổng rate khi nhiều replica.

Tham khảo kỹ thuật: [MailKit SMTP](https://mimekit.net/docs/html/T_MailKit_Net_Smtp_SmtpClient.htm), [SendAsync exceptions/semantics](https://mimekit.net/docs/html/M_MailKit_Net_Smtp_SmtpClient_SendAsync.htm), [MailKit NuGet](https://www.nuget.org/packages/MailKit/4.18.2).
