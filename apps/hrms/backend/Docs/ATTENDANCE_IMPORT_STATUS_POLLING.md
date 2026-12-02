> RETIRED 24-10-2026: /api/attendance/imports/{jobId} status polling is no longer exposed. Attendance row writes return synchronously from GraphQL; see GRAPHQL_CONTRACT.md.

# GET Status: timeout khi polling

Đường dẫn: GET /api/attendance/imports/{jobId}. Action AttendanceImportController.Status chỉ gọi service.GetAsync một lần; không có vòng lặp, tự refresh hoặc redirect trong action.

## Nguyên nhân có thể tái hiện từ backend

Worker trước đây giữ UPDLOCK/HOLDLOCK trên dòng job từ đầu đến cuối batch, bao gồm bulk staging, validate, chờ khóa raw và deduplicate. GET cần đọc dòng job nên bị chặn. Khi caller tiếp tục tạo GET mới trước khi GET cũ trả về, các request có thể dồn lên rồi timeout. Chưa có HAR/log network production hoặc source frontend để xác nhận timer/redirect cụ thể của caller.

## Bản sửa

- Worker vẫn giữ session application lock theo job để loại trừ worker thứ hai. Đọc kiểm tra trạng thái đầu batch không giữ khóa dòng job suốt tác vụ nặng.
- Parse kiểm tra lại PROCESSING khi cập nhật counters/checkpoint. Nếu cancel đã xảy ra, transaction batch rollback. FinishParse không được ghi đè CANCELLED thành READY.
- Job row chỉ được cập nhật ở cuối tác vụ nặng; import hoàn tất dùng counters đã cập nhật atomic theo batch, không scan lại toàn staging trong khi giữ khóa COMPLETED.
- Status đọc dữ liệu đã commit, giữ snapshot nhất quán giữa job/metadata bằng khóa đọc ngắn; không dùng NOLOCK/dirty read.
- Status có ngân sách mặc định 5 giây cho đường request/DB; chờ khóa SQL mặc định tối đa 1.000 ms. Lock timeout trả 503 ATTENDANCE_IMPORT_STATUS_BUSY; phản hồi có Retry-After: 3. Khôi phục LOCK_TIMEOUT trước khi trả connection về pool; cleanup có giới hạn riêng 1 giây.
- Status không có retry nội bộ. Cache-Control no-store và X-Poll-Interval-Seconds: 3 hướng dẫn caller đọc trạng thái mới. Các header này không tự tạo request ở backend hoặc browser.

Cấu hình section AttendanceImportV2: StatusTimeoutSeconds, StatusLockTimeoutMilliseconds, StatusPollIntervalSeconds. Giá trị mẫu trong AttendanceImportV2.config.example.json. CommandTimeoutSeconds=120 vẫn dành cho xử lý import. Bản sửa không cần thay đổi schema/migration; triển khai binary chứa SQL resources mới.

## Caller cần tránh tạo request chồng nhau

GET lặp cách nhau vài giây là bình thường khi đang UPLOADED/PROCESSING/IMPORTING. Chỉ tạo lần GET tiếp theo sau khi lần trước hoàn tất; không dùng setInterval với callback async đang còn pending. Dừng tại READY để chờ duyệt, hoặc COMPLETED/FAILED/CANCELLED. Sau confirm có thể bắt đầu một đợt polling mới. Hủy request/timer khi đổi job hoặc rời trang; tránh watch/onMounted cùng khởi tạo nhiều poller.

Ví dụ bộ điều khiển polling trong setup() Vue; gọi stopPolling() ở onUnmounted. Đây là ví dụ tích hợp, chưa sửa caller thực tế vì repo backend không chứa frontend:

```js
let activePoll = null;
function stopPolling() {
  activePoll?.abort();
  activePoll = null;
}
async function startPolling(jobId, onStatus, onError) {
  stopPolling();
  const run = new AbortController();
  activePoll = run;
  let busyCount = 0;
  const wait = (ms) => new Promise(resolve => {
    if (run.signal.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      run.signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    run.signal.addEventListener('abort', done, {once: true});
  });
  try {
    while (!run.signal.aborted) {
      const response = await fetch(`/api/attendance/imports/${jobId}`, {
        headers: {Authorization: `Bearer ${token}`},
        cache: 'no-store', signal: run.signal
      });
      const body = await response.json();
      if (run.signal.aborted) break;
      if (!response.ok) {
        if (response.status === 503 && body.title === 'ATTENDANCE_IMPORT_STATUS_BUSY' && ++busyCount <= 3) {
          const seconds = Number(response.headers.get('Retry-After')) || 3;
          await wait(Math.min(30, Math.max(3, seconds) * busyCount) * 1000);
          continue;
        }
        throw body; // Dừng; không retry vô hạn 401/403/404/500/thiếu migration.
      }
      busyCount = 0;
      onStatus(body);
      if (['READY', 'COMPLETED', 'FAILED', 'CANCELLED'].includes(body.status)) break;
      await wait(3000); // Await trước khi tạo GET mới, chỉ một request đang chạy.
    }
  } catch (error) {
    if (!run.signal.aborted) onError(error);
  } finally {
    if (activePoll === run) activePoll = null;
  }
}
```

## Đã kiểm thử

- HTTP: một request Status gọi GetAsync đúng một lần; service chậm trả 503 + Retry-After theo ngân sách; no-store và polling header.
- SQL LocalDB theo DDL thực tế: cố ý làm staging/duplicate validation chạy lâu và giữ khóa raw; Status vẫn trả phase đã commit. 20 GET đồng thời hoàn tất trong lúc raw writer còn đang chờ khóa.
- Khóa trực tiếp job row trả lỗi busy trong giới hạn chờ; không lộ giá trị TenFile chưa commit.
- Cancel trong batch parse và cuối validate vẫn thắng, checkpoint/batch rollback; retry, dedup, confirm đồng thời và các kiểm tra schema trước đây vẫn PASS.

Các test chạy trên LocalDB tạm riêng, không thay đổi database HRMS.
