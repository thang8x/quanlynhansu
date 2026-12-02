# HRMS – Notification Email Backend Implementation (V1)

> **Mục đích:** Tài liệu giao việc cho AI coding agent triển khai module gửi email Gmail vào **Backend HRMS hiện hữu**. Không tạo ứng dụng mới, không thay thế API hoặc cấu trúc dữ liệu hiện có. Ngôn ngữ: C#, ASP.NET Core, SQL Server, ADO.NET, MailKit.
>
> **Nguồn SQL tham chiếu:** `HRMS_Notification_Procedures.sql` (11 procedures). **Quan trọng:** Agent phải đối chiếu file SQL thực tế, schema và repository hiện hữu trước khi code. Tài liệu này là đặc tả triển khai, không khẳng định đã kiểm tra repository của người dùng.

## 0. Chỉ thị bắt buộc cho AI Agent

1. Đọc solution, `.csproj`, `Program.cs`, DI, cấu hình, auth/authorization, conventions, service/repository, logging, middleware xử lý lỗi, endpoint REST/GraphQL, nghiệp vụ phê duyệt/phát hành `PhanCongCa` và cấu trúc thư mục. **Không tự tạo solution/project mới**.
2. Đọc schema thực tế bằng `sys.tables`, `sys.columns`, PK/FK/index/constraints và định nghĩa toàn bộ `SpThongBao_*` từ `sys.sql_modules`. So sánh với file SQL được cung cấp; báo cáo mọi chênh lệch. **Không chạy DROP/TRUNCATE/ALTER phá dữ liệu**.
3. Kiểm tra đã tồn tại Notification service, SMTP client, background jobs, scheduler, outbox, event bus, email templates, configuration. **Tái sử dụng** khi phù hợp, tránh tạo API/service trùng lặp.
4. Giữ nguyên REST/GraphQL và conventions hiện có; chỉ bổ sung tối thiểu. Không thay đổi route hiện hữu nếu không được yêu cầu. Dùng REST cho command, truy vấn theo convention dự án.
5. Không ghi Gmail App Password vào source, SQL, log, response hoặc commit. Chỉ dùng secret store / environment variables.
6. Không tự động gửi thư thật khi chạy migration, test hoặc khởi động môi trường dev. Có feature flag `Notification:Email:Enabled=false` mặc định; test bằng fake provider.
7. Mỗi thay đổi phải kèm test, logging và rollback; báo cáo danh sách file đã sửa, API mới, SQL thay đổi, lệnh chạy test và các điểm còn chưa xác minh.
8. Nếu thiếu bảng/cột/procedure/định danh phát hành lịch, **dừng phần phụ thuộc và đề xuất migration**, không tự đoán hoặc tạo FK vào bảng nhân sự.

## 1. Mục tiêu, phạm vi và tiêu chí hoàn thành

**Trong phạm vi V1:** cấu hình Gmail SMTP, gửi thử có phân quyền, render mẫu HTML, tạo yêu cầu Outbox, worker xử lý nền, trạng thái `PENDING/PROCESSING/SENT/FAILED/UNKNOWN/CANCELLED`, retry an toàn, audit log, danh sách phân trang, lịch sử, hủy, thống kê, phát hành lịch công và gửi cho đúng nhân viên; API kiểm soát quyền.

**Ngoài phạm vi V1:** tự động hóa Zalo cá nhân, Zalo OA, email marketing, xác nhận nhân viên đã đọc thư, hệ thống gửi email số lượng lớn vượt quota Gmail, gửi bảng lương không có bảo vệ phù hợp.

**Định nghĩa SENT:** Gmail SMTP đã chấp nhận message, **không** có nghĩa người nhận đã nhận vào inbox hoặc đã đọc. Không tuyên bố exactly-once qua SMTP; Outbox chỉ ngăn enqueue trùng và hỗ trợ xử lý an toàn.

## 2. Inventory bắt buộc trước khi sửa code

Agent xuất bảng audit:

| Hạng mục | File/bảng/procedure hiện có | Có thể tái sử dụng? | Thay đổi tối thiểu |
|---|---|---|---|
| Startup / DI / cấu hình | TBD | TBD | TBD |
| API auth + permission | TBD | TBD | TBD |
| ADO.NET / DbConnectionFactory | TBD | TBD | TBD |
| Background worker / Hangfire | TBD | TBD | TBD |
| Notification / email có sẵn | TBD | TBD | TBD |
| `NhanVien` + cột email | TBD | TBD | TBD |
| `PhanCongCa` + phê duyệt/phát hành | TBD | TBD | TBD |
| 5 bảng Notification | TBD | TBD | TBD |
| 11 stored procedures | TBD | TBD | TBD |

SQL kiểm tra nhanh:

```sql
SELECT t.name AS TableName, c.name AS ColumnName, ty.name AS DataType,
       c.max_length, c.is_nullable
FROM sys.tables t
JOIN sys.columns c ON c.object_id=t.object_id
JOIN sys.types ty ON ty.user_type_id=c.user_type_id
WHERE t.name IN ('ThongBaoCauHinh','ThongBaoMau','ThongBaoDotGui',
 'ThongBaoOutbox','ThongBaoLichSu','NhanVien','PhanCongCa')
ORDER BY t.name,c.column_id;

SELECT p.name, OBJECT_DEFINITION(p.object_id) AS Definition
FROM sys.procedures p WHERE p.name LIKE 'SpThongBao[_]%';
```

## 3. Kiến trúc module (điều chỉnh theo solution thực tế)

```text
Modules/Notifications/
  Api/                    # Controllers hoặc endpoint conventions hiện tại
  Application/            # Services, DTOs, validation, authorization
  Domain/                 # Enums, contracts
  Infrastructure/
    Persistence/          # ADO.NET gọi stored procedures
    Email/                # GmailSmtpProvider (MailKit)
    Workers/              # NotificationBackgroundService
  Templates/              # Template renderer hoặc mẫu trong DB
```

Luồng: `HRMS API phát hành lịch -> transaction lưu phiên bản phát hành + enqueue -> SQL Outbox -> Worker claim -> render -> Gmail SMTP -> Complete + audit -> API lịch sử`.

**Ranh giới transaction:** nếu phát hành lịch và enqueue dùng chung SQL Server database, chúng phải commit/rollback cùng transaction. Nếu API nghiệp vụ đã có transaction, truyền cùng `SqlConnection` và `SqlTransaction` cho thao tác enqueue. Không gửi SMTP trong transaction. Nếu logic hiện tại phát hành bằng procedure riêng, kiểm tra khả năng thêm enqueue trong cùng transaction trước khi tích hợp.

## 4. Ánh xạ database và 11 stored procedures (đúng tên/tham số file SQL)

| Procedure | Đầu vào chính | Công dụng |
|---|---|---|
| `SpThongBao_ClaimBatch` | `@BatchSize`, `@WorkerId`, `@LockSeconds` | Atomic claim các `PENDING` đến hạn, tăng `SoLanThu`; trả các dòng đã claim |
| `SpThongBao_Complete` | `@OutboxId`, `@WorkerId`, `@ExpectedAttempt`, `@Result`, `@Provider`, `@ProviderMessageId`, `@ErrorCode`, `@ErrorMessage`, `@RetryDelaySeconds`, `@DurationMs` | Hoàn tất attempt có fencing + audit |
| `SpThongBao_Retry` | `@OutboxId`, `@RequestedBy`, `@ResetAttempts` | Retry thủ công có kiểm soát |
| `SpThongBao_Recover` | `@BatchSize` | Phục hồi các lease hết hạn theo chính sách SQL |
| `SpThongBao_Cancel` | `@OutboxId`, `@Reason` | Hủy khi chưa gửi |
| `SpThongBao_ThongKe` | `@DotGuiId`, `@UpdateCounters` | Thống kê theo đợt; cập nhật counters nếu được yêu cầu |
| `SpThongBao_Enqueue` | `@DotGuiId`, `@MauId`, `@MaNhanVien`, `@MaKenh`, `@DiaChiNguoiNhan`, `@TenNguoiNhan`, `@TieuDe`, `@NoiDung`, `@PayloadJson`, `@LoaiNghiepVu`, `@MaThamChieu`, `@PhienBanNghiepVu`, `@IdempotencyKey`, `@MaxRetry`, `@ThoiGianGuiTiep` | Tạo thông báo, chống trùng |
| `SpThongBao_ResolveUnknown` | `@OutboxId`, `@Resolution`, `@ResolvedBy`, `@Reason`, `@ProviderMessageId` | Xử lý trạng thái không xác định bởi người có quyền |
| `SpThongBao_DanhSach` | `@TrangThai`, `@MaKenh`, `@MaNhanVien`, `@DotGuiId`, `@Page`, `@PageSize` | Truy vấn phân trang |
| `SpThongBao_LichSu` | `@OutboxId` | Lịch sử từng lần thử |
| `SpThongBao_CancelSuperseded` | `@LoaiNghiepVu`, `@MaThamChieu`, `@KeepVersion` | Hủy các phiên bản lịch cũ còn chờ |

**Quan trọng:** Xác minh các result sets và hành vi transaction từ nội dung SQL thực tế, không suy luận từ tên procedure. Nếu procedure chưa trả đủ dữ liệu hoặc có lỗ hổng logic, tạo migration bổ sung có review, không viết SQL ad-hoc thay thế âm thầm.

### Quy tắc repository

- Dùng `Microsoft.Data.SqlClient`, `SqlCommand.CommandType = StoredProcedure`, tham số **có kiểu/độ dài cụ thể** (`SqlDbType`, `Size`) thay vì `AddWithValue` cho chuỗi/ngày.
- `CancellationToken` phải truyền vào `OpenAsync`, `ExecuteReaderAsync`, `ExecuteNonQueryAsync`.
- Dùng UTC cho mọi timestamp, `DateTime2(3)`; không đưa local timezone vào cột UTC.
- Dùng `await using` cho connection/command/reader khi hỗ trợ; connection factory hiện có được ưu tiên.
- Bắt lỗi unique/idempotency đúng nghĩa: không nuốt mọi `SqlException`; chỉ trả lại bản ghi đã tồn tại khi kiểm chứng khóa trùng đúng `IdempotencyKey`.
- Không query hoặc update bảng `NhanVien`/`PhanCongCa` từ Worker để tự đoán người nhận; dữ liệu người nhận phải được xác định khi enqueue và có snapshot phù hợp.
- Phải có transaction khi ghi trạng thái gửi + audit; `SpThongBao_Complete` đã xử lý phần này.

## 5. Cấu hình Gmail và bảo mật

Dùng MailKit/MimeKit. Cấu hình tham chiếu (không có mật khẩu):

```json
{
  "Notification": {
    "Email": {
      "Enabled": false,
      "Provider": "GMAIL_SMTP",
      "Host": "smtp.gmail.com",
      "Port": 587,
      "Security": "StartTls",
      "SenderEmail": "your-hrms@gmail.com",
      "SenderName": "HRMS - Phong Nhan Su",
      "BatchSize": 20,
      "LockSeconds": 120,
      "MaxRetry": 3,
      "DelayBetweenMessagesMs": 1000,
      "WorkerPollSeconds": 10
    }
  }
}
```

- Secret: environment `Notification__Email__AppPassword` hoặc secret store; không lưu plaintext trong `ThongBaoCauHinh.SecretReference` (chỉ lưu tên tham chiếu).
- `smtp.gmail.com:587`, `SecureSocketOptions.StartTls`; **không** dùng `SslOnConnect` trên port 587.
- Gmail App Password chỉ dùng nếu tài khoản đủ điều kiện và được bật xác minh hai bước. Nếu không khả dụng, thiết kế `IEmailProvider` để thay bằng OAuth2/Gmail API.
- Validate `SenderEmail`, host/port, timeout, recipient, HTML, subject; không log nội dung bí mật. `SenderEmail` cần khớp tài khoản/alias được Gmail cho phép.
- Dùng tài khoản chuyên dụng, theo dõi giới hạn/quota Gmail; không hardcode giả định về số email tối đa/ngày.
- Thêm `IEmailProvider` với `SendAsync` trả `ProviderMessageId`/message-id khi có thể; nếu MailKit không xác nhận id từ SMTP thì tự tạo `MimeMessage.MessageId` để tương quan, **không** coi là chứng cứ người nhận đã nhận.
- Test mail chỉ gửi khi admin chủ động gọi API, tới địa chỉ được phép và có rate limit; không gửi khi khởi động app.

### Hợp đồng service đề xuất

```csharp
public sealed record EmailSendRequest(
    string To, string Subject, string HtmlBody,
    string? CorrelationId = null);

public sealed record EmailSendResult(string? MessageId);

public interface IEmailProvider
{
    Task<EmailSendResult> SendAsync(
        EmailSendRequest request, CancellationToken cancellationToken);
}

public interface INotificationRepository
{
    Task<IReadOnlyList<ClaimedNotification>> ClaimBatchAsync(
        int batchSize, string workerId, int lockSeconds, CancellationToken ct);
    Task CompleteAsync(NotificationCompletion completion, CancellationToken ct);
    // Enqueue, Retry, Recover, Cancel, List, History, Statistics, ResolveUnknown
    // Phải ánh xạ chính xác với procedure hiện có.
}
```

Không tạo DTO duplicate nếu solution đã có type tương đương.

## 6. Worker – thuật toán bắt buộc

1. Kiểm tra feature flag và cấu hình; nếu Gmail chưa bật, không claim email (xem **lưu ý đa kênh**).
2. Dùng `IServiceScopeFactory` để resolve scoped repository và provider; `BackgroundService` là singleton.
3. Gọi `SpThongBao_ClaimBatch`; tạo `WorkerId` duy nhất theo instance; đọc `SoLanThu` của từng row làm `ExpectedAttempt`.
4. Kiểm tra kênh và tính hợp lệ người nhận; render HTML từ template/payload snapshot; HTML-encode biến văn bản, URL allowlist.
5. Gửi MailKit với timeout rõ ràng; hạn chế concurrency/rate theo cấu hình; cancellation token được truyền xuyên suốt.
6. Kết quả SMTP thành công: `SpThongBao_Complete` với `@Result='SENT'`.
7. Lỗi vĩnh viễn (recipient sai, cấu hình/auth sai): `FAILED`; lỗi tạm thời được xác định rõ: `RETRY` với exponential backoff + jitter, không vượt giới hạn.
8. Nếu **không thể xác định** SMTP đã chấp nhận hay chưa (timeout/mất kết nối sau khi gửi DATA), dùng `UNKNOWN`, không retry tự động.
9. Nếu lease hết hạn hoặc Worker chết: `SpThongBao_Recover` theo lịch, có kiểm tra fencing. **Rà soát procedure Recover để không tự động retry các attempt SMTP có kết quả mơ hồ**; nếu cần, thay đổi chính sách để chuyển `UNKNOWN`.
10. Không giữ SQL transaction trong lúc gọi SMTP; không dùng `Task.Run` fire-and-forget; ghi structured logs có `OutboxId`, `DotGuiId`, `WorkerId`, `Attempt`, `CorrelationId`, thời lượng, trạng thái.

**Lưu ý đa kênh quan trọng:** Procedure `SpThongBao_ClaimBatch` trong script hiện tại **không có tham số `@MaKenh`**. Nếu Outbox chứa `ZALO`/`SMS`, Email Worker có thể claim nhầm. Trước khi chạy production, **phải** (a) bổ sung filter kênh vào procedure theo migration được review hoặc (b) có dispatcher tổng hợp định tuyến đúng provider; không đánh dấu `FAILED` các bản ghi Zalo chỉ vì Email Worker không hỗ trợ. V1 có thể giới hạn enqueue tự động chỉ `EMAIL` và tắt queue Zalo, nhưng vẫn cần guard.

**Lease:** `LockSeconds` phải lớn hơn thời gian xử lý một attempt hoặc có heartbeat/renew lease được thiết kế và kiểm thử. Không đặt batch lớn rồi xử lý tuần tự khiến các bản ghi cuối batch hết lease trước khi gửi. Ưu tiên batch nhỏ/concurrency hữu hạn; claim từng đợt phù hợp timeout. Nếu cần renew lease, phải bổ sung procedure có fencing thay vì update trực tiếp không kiểm soát.

## 7. Template rendering

- Lấy template theo `MauId`/`MaMau`, `MaKenh`, `PhienBan`, chỉ sử dụng phiên bản hợp lệ; không thay đổi bản đã dùng.
- Dùng renderer có cơ chế escaping an toàn; placeholder ví dụ: `{{HoTenNhanVien}}`, `{{Thang}}`, `{{Nam}}`, `{{TenBoPhan}}`, `{{DuongDanLichCong}}`, `{{PhienBan}}`.
- Nội dung email và subject cần snapshot ổn định cho lần retry; nếu template thay đổi sau enqueue, phải giữ nguyên version hoặc nội dung đã render. Không render lại từ lịch công mới nhất nếu đang gửi bản đã phát hành cũ.
- Link đến lịch công yêu cầu đăng nhập, kiểm tra quyền nhân viên; không dùng URL public có token dễ đoán hoặc đưa dữ liệu nhạy cảm vào query string.
- HTML-encode text; URL phải HTTPS và thuộc allowlist domain HRMS. Không cho phép raw HTML từ payload nhân viên.

## 8. Tích hợp nghiệp vụ lịch công

- Tìm đúng command/service hiện tại duyệt/phát hành `PhanCongCa`. Không tự coi `Approved` là `Published` nếu nghiệp vụ tách hai bước.
- Khi phát hành thành công, tạo `ThongBaoDotGui` nếu cần, snapshot người nhận từ `NhanVien` và email hợp lệ; một nhân viên một email cho mỗi phiên bản/kênh.
- `IdempotencyKey` có dạng ổn định: `LICH_CONG:{publicationId}:{version}:{employeeId}:EMAIL` (nếu dài hơn `VARCHAR(200)`, dùng SHA-256 hex của canonical input). Định danh `publicationId` phải lấy từ schema thực tế; không giả định `PhanCongCa.Id` là đợt phát hành.
- Phát hành lại cùng phiên bản không tạo Outbox trùng. Phiên bản mới được phép tạo thông báo mới. `SpThongBao_CancelSuperseded` chỉ hủy bản chưa gửi theo phạm vi phù hợp, không xóa lịch sử đã gửi.
- Nếu email thiếu/không hợp lệ: ghi nhận skip/error nghiệp vụ theo thiết kế đã review; không gửi nhầm sang email của nhân viên khác.
- Không tạo job gửi toàn bộ nhân viên từ frontend; API backend phải kiểm tra quyền truy cập từng bộ phận và tính lại danh sách người nhận.
- Nếu nghiệp vụ chưa có bảng/ID phiên bản phát hành, báo cáo đề xuất migration trước khi viết phần tích hợp.

## 9. REST API đề xuất (chỉ bổ sung nếu chưa có)

| Method | Endpoint | Quyền | Hành vi |
|---|---|---|---|
| GET | `/api/notifications` | `NOTIFICATION_VIEW` | Danh sách phân trang, filter và scope |
| GET | `/api/notifications/{id}/history` | `NOTIFICATION_VIEW` | Lịch sử một thông báo |
| GET | `/api/notifications/batches/{id}/stats` | `NOTIFICATION_VIEW` | Thống kê đợt |
| POST | `/api/notifications/email/test` | `NOTIFICATION_CONFIG` | Test SMTP đến địa chỉ được phép |
| POST | `/api/notifications/{id}/retry` | `NOTIFICATION_RETRY` | Retry có lý do/audit |
| POST | `/api/notifications/{id}/cancel` | `NOTIFICATION_SEND` | Hủy nếu chưa gửi |
| POST | `/api/notifications/{id}/resolve-unknown` | `NOTIFICATION_CONFIG` | Admin xác minh và xử lý UNKNOWN |
| GET/PUT | `/api/notifications/config/email` | `NOTIFICATION_CONFIG` | Xem/sửa cấu hình không bí mật |
| GET/PUT | `/api/notifications/templates` | `NOTIFICATION_TEMPLATE_EDIT` | Xem/sửa mẫu, tạo version |
| POST | `/api/notifications/preview` | `NOTIFICATION_SEND` | Xem trước HTML đã render |

**Không tạo endpoint publish mới nếu nghiệp vụ đã có API duyệt/phát hành**; tích hợp enqueue trong command đó. Endpoint cần validate input, authorize theo scope, chống CSRF khi dùng cookie auth, phân trang giới hạn, audit thay đổi, rate limit các thao tác gửi và không lộ stack trace/secret.

Response convention: dùng chuẩn API hiện tại; lỗi chuẩn hóa `VALIDATION_ERROR`, `NOT_FOUND`, `FORBIDDEN`, `CONFLICT`, `PROVIDER_UNAVAILABLE`. `UNKNOWN` phải được thể hiện rõ trên UI. Test SMTP không trả App Password.

## 10. Cấu hình DI và lifecycle

```csharp
// Pseudocode – điều chỉnh theo conventions project:
services.Configure<NotificationEmailOptions>(
    configuration.GetSection("Notification:Email"));
services.AddScoped<IEmailProvider, GmailSmtpProvider>();
services.AddScoped<INotificationRepository, SqlNotificationRepository>();
services.AddScoped<INotificationService, NotificationService>();
services.AddHostedService<NotificationBackgroundService>();
```

- Worker singleton dùng `IServiceScopeFactory.CreateAsyncScope()` mỗi batch.
- `IOptionsMonitor<T>` cho settings có thể thay đổi; validate config ở startup nhưng không crash toàn HRMS nếu email được tắt và secret chưa thiết lập.
- Nếu nhiều replicas, tất cả Worker phải sử dụng atomic claim + fencing; scheduler Recover không được làm phát sinh retry mơ hồ.
- Nếu đã dùng Hangfire/Quartz trong backend, ưu tiên cơ chế hiện có.

## 11. Kiểm thử bắt buộc

**Unit tests:** template escape, URL allowlist, validate recipient, error classification, retry/backoff, idempotency-key, authorization, worker cancellation.

**Integration SQL:** enqueue cùng khóa hai lần, nhiều Worker claim đồng thời, complete sai `WorkerId`/`ExpectedAttempt` phải thất bại, claim sau lease expiry, Recover, Cancel, Retry, ResolveUnknown, ThongKe, phân trang; đảm bảo transaction rollback nếu audit insert lỗi.

**Integration SMTP:** fake provider thành công, auth fail, recipient invalid, transient failure, timeout trước/sau SMTP DATA (mơ hồ => UNKNOWN), throttling; không gửi email thật trong CI.

**End-to-end:** phát hành lịch 1 nhân viên, 100 nhân viên, phát hành lại cùng version, phiên bản mới, thiếu email, bộ phận khác scope, app restart giữa batch, nhiều instance; kiểm tra lịch sử và thống kê.

**Acceptance:**

- [ ] Không có gửi email khi `Enabled=false`.
- [ ] Không lộ App Password trong code, SQL, log, response.
- [ ] Phát hành lịch và enqueue nhất quán transaction.
- [ ] Cùng `IdempotencyKey` không tạo bản ghi trùng.
- [ ] Hai Worker không claim cùng row đang được lease hợp lệ.
- [ ] Complete sai lease/attempt bị từ chối.
- [ ] SMTP thành công được ghi `SENT` + audit; `SENT` không bị hiểu là đã đọc.
- [ ] Lỗi mơ hồ thành `UNKNOWN`, không retry tự động.
- [ ] Không claim Zalo bằng Gmail Worker.
- [ ] API kiểm tra quyền và scope nhân sự.
- [ ] Unit/integration tests pass; build pass.

## 12. Trình tự thực hiện cho Agent

**Phase A – Audit (chưa sửa):** quét repo, SQL schema/procedures, phát hành lịch; tạo báo cáo mismatch + kế hoạch file thay đổi.

**Phase B – Infrastructure:** Options, Gmail provider, DI, repository ADO.NET ánh xạ đúng 11 SP, error taxonomy, template renderer, fake provider.

**Phase C – Worker:** claim, lease, send, complete, retry, recover, UNKNOWN, telemetry. Sửa những khoảng trống SQL cần thiết qua migration review (đặc biệt filter `MaKenh`, lease timeout).

**Phase D – API:** admin test, config, template, list/history/stats, retry/cancel/resolve, authorization.

**Phase E – Attendance integration:** tích hợp vào service phát hành hiện hữu; snapshot, idempotency, version, transaction; không thay đổi logic chấm công.

**Phase F – QA & handoff:** test, build, hướng dẫn thiết lập Gmail App Password bằng secret store, migration/rollback, hướng dẫn bật feature flag theo môi trường.

## 13. Format báo cáo bàn giao

Agent phải trả:

1. **Audit trước triển khai:** đường dẫn file/module đã tìm thấy, schema/procedures đã kiểm tra, mismatch và giả định chưa xác minh.
2. **Danh sách file sửa/tạo** và lý do; không ghi “hoàn tất” cho code chưa chạy/test.
3. **API contract**: method/path/request/response/permission và ví dụ curl.
4. **SQL migrations**: script forward, rollback an toàn, điều kiện chạy, kết quả kiểm tra.
5. **Cấu hình môi trường**: biến môi trường bắt buộc, secrets, feature flags, rate limit.
6. **Kết quả kiểm thử**: command, số test pass/fail, lỗi tồn tại.
7. **Rủi ro còn lại**: quota Gmail, duplicate SMTP mơ hồ, lease, worker đa instance, scope quyền.

---

### Prompt ngắn để giao việc cho coding agent

> Đọc toàn bộ file `HRMS_Notification_Backend_Implementation.md` và file `HRMS_Notification_Procedures.sql`. Trước tiên quét toàn bộ Backend HRMS và SQL Server schema thực tế, lập bảng đối chiếu rồi mới sửa code. Triển khai Notification Email Gmail V1 theo kiến trúc hiện có, ADO.NET + stored procedures, MailKit, BackgroundService/worker hiện hữu, bảo mật secrets, idempotency, lease fencing, UNKNOWN và test. Tuyệt đối không tạo project/API/service trùng, không thay đổi nghiệp vụ phân công ca, không chạy migration phá dữ liệu, không gửi email thật khi test. Báo cáo file thay đổi, migration, test và các điểm chưa xác minh.
