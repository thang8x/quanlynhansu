> RETIRED 24-10-2026: REST file-import routes in this document have been removed. The FE now writes normalized rows through ghiNhanMayChamCongTheoLo; see GRAPHQL_CONTRACT.md for the active contract.

# Đồng bộ chấm công: Import v2

## Cập nhật schema ngày 22/10/2026

Bản hiện tại đã sửa để dùng đúng **ChamCongImportJob.TrungLap** và **ChamCongImportStaging.MaMay**, cùng giới hạn **DuLieuGoc nvarchar(1000)** của DDL người dùng gửi. Xem [hướng dẫn sửa schema và migration](ATTENDANCE_IMPORT_SCHEMA_FIX.md). Không dùng ChamCongImportStagingV2. Thông tin ownership/retry/checkpoint/event được khai báo trong hai bảng metadata bổ sung, không giả định có sẵn trên hai bảng chính.

## API và quyền

Base `/api/attendance/imports`. JWT + policy `Attendance.Import`: permission claim tương ứng hoặc role admin `0`/HR `3`. Subject NameIdentifier/sub (tối đa 50 ký tự) là chủ job; job ngoài scope trả 404, kể cả admin. So sánh subject phân biệt hoa/thường.

| Method | Route | Response |
|---|---|---|
| POST | `/` | Multipart field `file`; 202 `{jobId,status,fileName,statusUrl}` |
| GET | `/{id}` | 200 job/status/counters/phase/progress/errorMessage |
| GET | `/{id}/preview?page=1&pageSize=50&status=ALL` | 200 `{items,page,pageSize,totalRecords}` |
| GET | `/{id}/errors?page=1&pageSize=50` | Phân trang dòng INVALID |
| POST | `/{id}/confirm` | READY → IMPORTING; 202 `{jobId,status}` |
| POST | `/{id}/cancel` | UPLOADED/PROCESSING/READY → CANCELLED; 200 `{jobId,status}` |
| POST | `/{id}/retry` | FAILED → phase cũ, giữ job ID; 202 `{jobId,status}` |

Confirm lặp ở IMPORTING/COMPLETED là idempotent. IMPORTING không được cancel. Page từ 1, mặc định pageSize=50, tối đa 100 (configurable). Filter: ALL/VALID/DUPLICATE_FILE/ALREADY_EXISTS/INVALID/IMPORTED.

Status job: UPLOADED, PROCESSING, READY, IMPORTING, COMPLETED, FAILED, CANCELLED. Counters `valid`, `duplicateInFile`, `alreadyExists`, `invalid`, `imported` loại trừ nhau; `TrungLap` trong DB là duplicateInFile + alreadyExists. Header không tính vào totalLines. Khi PROCESSING, counters là tạm thời; progressPercent=0 do chưa biết tổng dòng. READY/COMPLETED=100.

Preview item: `{id,lineNumber,employeeCode,punchTime,machineCode,status,errorMessage}`. Mã nhân viên là giá trị trong file, được đối chiếu với mapping DB; không khớp thành INVALID.

ProblemDetails: 400 file/param sai, 401/403 auth, 404 ngoài scope/không tồn tại, 409 transition hoặc cấu hình nguồn ghi chưa xác nhận, 413 quá dung lượng, 422 header/encoding không hỗ trợ, 500 lỗi hệ thống, **503 thiếu migration/schema import không tương thích**. `title` là mã lỗi; `traceId` phục vụ tra cứu. Không trả path, storage key, raw line, SQL exception hoặc stack trace.

## Định dạng .dat đã xác nhận

UTF-8 có/không BOM, LF hoặc CRLF, phân cách bằng tab. Header bắt buộc theo đúng thứ tự:

```text
MaThietBi	MaNguoiDungMay	MaNhanVien	ThoiGianQuet	LoaiSuKien
1	000057	000064	2026-10-01 05:48:00	I
```

`\t` ở ví dụ biểu diễn tab thật. Dòng dữ liệu đầu có lineNumber=2. Mã giữ số 0 đầu; thiết bị nguyên dương; timestamp duy nhất yyyy-MM-dd HH:mm:ss, giữ giờ local; event I/O/U. Không suy đoán offset/Unix/CSV/binary. Mapping NhanVienMaChamCong theo thiết bị/người dùng/ngày hiệu lực inclusive; thiếu/mơ hồ/khác MaNhanVien trong file → INVALID. Dòng quá dài/sai cấu trúc không làm mất dòng hợp lệ. Sai encoding có thể làm job FAILED trước confirm; không ghi raw khi mới preview.

## Vue 3

```js
const headers = { Authorization: `Bearer ${token}` };
const form = new FormData();
form.append('file', selectedFile);
const job = await fetch('/api/attendance/imports', {
  method: 'POST', headers, body: form
}).then(readResponse);
localStorage.setItem('attendanceImportJobId', String(job.jobId));
// Poll job.statusUrl mỗi 2–5 giây. Khi READY, tải preview và chờ người dùng duyệt.
const preview = await fetch(`${job.statusUrl}/preview?page=1&pageSize=50`, {headers}).then(readResponse);
// Chỉ gọi sau khi người dùng xác nhận:
await fetch(`${job.statusUrl}/confirm`, {method:'POST', headers}).then(readResponse);
// Tiếp tục poll tới COMPLETED/FAILED. 202 chỉ là đã nhận job.
async function readResponse(response) {
  const body = await response.json();
  if (!response.ok) throw body;
  return body;
}
```

Không tự đặt Content-Type cho FormData; browser tạo boundary. Reload lấy ID đã lưu rồi GET status. Không gửi một triệu records JSON. API REST `/api/cham-cong/import-rows` và GraphQL `batDauDongBoMayChamCong(rows)` giữ nguyên contract để tương thích, đánh dấu deprecated và giữ giới hạn 10.000 records/request. Audit DotDongBo cũ và job mới có ID riêng. Repo không chứa caller Vue để cập nhật trực tiếp.

## Cấu hình và triển khai

- Review/apply AttendanceImportV2.Migration.sql đã sửa, xem ATTENDANCE_IMPORT_SCHEMA_FIX.md. Không xóa/tạo lại hai bảng có sẵn.
- Ghép AttendanceImportV2.config.example.json vào appsettings hoặc attendance-import.json đã được Program nạp. Không có secret trong cấu hình mẫu.
- DEBUG dùng DefaultConnection, Release dùng AzureConnection theo DbHelper hiện hữu. Script không tự chạy lúc startup.
- Xác nhận DDL raw và CHECK Nguon trước cấu hình RawSchemaVerified=true, Source và SourceEvent hợp lệ. Source không có mặc định; snapshot khi confirm và giữ khi retry.
- Storage mặc định ngoài wwwroot, streaming SHA256 và tên key ngẫu nhiên. Docker cần volume bền vững; IIS cần quyền ghi. Nhiều instance phải có shared storage hoặc thay IImportFileStorage bằng object storage.
- Request/proxy/IIS cần cho phép MaxFileBytes + overhead multipart. WorkerEnabled, PollSeconds, BatchSize, CommandTimeoutSeconds, MaxAttempts, RetentionDays cấu hình trong section AttendanceImportV2.

SQL job + metadata là queue bền vững. Worker giữ session application lock theo job, kiểm tra lock mỗi transaction; đóng connection thì SQL giải phóng khóa. Parse đọc streaming, DataTable chỉ chứa một batch; staging + metadata + checkpoint commit cùng nhau. Restart đọc từ đầu, bỏ qua dòng đã checkpoint. Không giữ toàn file trong RAM.

Khóa trùng theo writer cũ: thiết bị + người dùng máy + timestamp đến giây + event. Preview dùng ROW_NUMBER rồi kiểm tra DB; import kiểm tra lại dưới TABLOCKX/HOLDLOCK trên raw, ghi raw + staging + counters cùng transaction từng batch. Khóa bảng có thể chặn writer khác, cần benchmark schema production. Không dùng MERGE hoặc thay index partition chưa xác minh.

Mapping được kiểm tra lại trước insert. Partition boundary chỉ đọc; ngoài khoảng đã chuẩn bị thành INVALID, không tự sửa partition. Deadlock/timeout/throttling có retry backoff giới hạn; lỗi cấu hình/dữ liệu dừng FAILED. FAILED có thể đã commit các batch trước, retry cùng job. Không tính công/lương hoặc xóa dữ liệu raw.

Retention chỉ xóa file terminal quá hạn, giữ job/staging/audit; file đã xóa không retry. READY không tự hết hạn. Lỗi mất kết nối sau tạo job giữ file để đối chiếu commit, thiếu migration bị phát hiện trước INSERT thì file được dọn. Rollback theo AttendanceImportV2.Rollback.sql, giữ hai bảng chính và dữ liệu lịch sử.

Kiểm thử: xem [báo cáo](ATTENDANCE_IMPORT_V2_TEST_REPORT.md). Các số benchmark cũ dùng fixture schema cũ không chứng minh tương thích với production; bản sửa có regression độc lập từ DDL được cung cấp.

## Polling Status và timeout

Bản sửa rút ngắn khóa job và tách timeout Status khỏi import. Xem [hướng dẫn polling, Retry-After và kiểm thử](ATTENDANCE_IMPORT_STATUS_POLLING.md). Không cần migration mới cho bản sửa Status.
