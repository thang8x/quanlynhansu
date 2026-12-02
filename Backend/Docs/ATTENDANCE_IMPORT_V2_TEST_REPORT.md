# Kiểm thử Attendance Import v2 — bản sửa schema

Ngày: 22/10/2026. Windows, .NET SDK 10.0.401, target net8.0.

## Nguyên nhân lỗi trước

Bộ SQL test trước tạo các bảng theo migration do module tự định nghĩa, nên chỉ chứng minh code và schema mới khớp nhau. Bộ test đó không chứng minh tương thích với hai bảng HRMS người dùng đang có. Bản sửa thay fixture bằng DDL độc lập từ hội thoại, có TrungLap, MaMay, DuLieuGoc nvarchar(1000), CreatedAt datetime2(7) và FileHash nullable.

## Kết quả bản sửa

- Build backend và project kiểm thử: PASS, không có compile error. Các nullable/member-hiding warnings hiện hữu và NU1900 do vulnerability feed không truy cập được vẫn còn.
- Parser/storage/HTTP suite: PASS header/BOM/giờ local/số 0 đầu, dòng sai/quá dài, extension/size/SHA256/cancellation/cleanup, các route, 401/403/404/413/500 và ProblemDetails 503 khi thiếu migration, Swagger.
- SQL integration: PASS trên LocalDB tạm với hai bảng được tạo từ **Tests/AttendanceImportChecks/Fixtures/ExistingImportSchema.sql** trước migration.
- Kiểm tra migration: chạy hai lần, không đổi bất kỳ tên cột/kiểu/width/scale/nullability/identity của hai bảng chính; giữ hàng dữ liệu lịch sử; không tạo ChamCongImportStagingV2.
- Thiếu metadata migration trả mã ATTENDANCE_IMPORT_SCHEMA_MIGRATION_REQUIRED trước truy vấn nghiệp vụ; không phát sinh Invalid column name.
- Tạo job + ownership metadata atomic: lỗi INSERT metadata rollback cả job. Job cũ không có metadata ownership không bị tự gán chủ hoặc tự enqueue.
- Mapping: ghi đúng MaMay/MaNhanVien vào staging; dùng TrungLap cho tổng trùng; counters chi tiết API nhất quán. Dòng lỗi dài 1.800 ký tự được lưu phần raw tối đa 1.000 ký tự, không làm SqlBulkCopy lỗi độ dài.
- Hồi quy nghiệp vụ: preview không ghi raw, pagination/filter/scope, duplicate trong file/DB/giữa job, nhiều thời điểm khác nhau được giữ, confirm/worker đồng thời, cancel, retry, rollback CHECK, crash sau BulkCopy trước checkpoint, restart sau raw commit, retention metadata đều PASS.
- Kiểm tra concurrent confirm phát hiện deadlock do thứ tự khóa khi join metadata; đã sửa transition lấy khóa job trước rồi mới đọc/cập nhật metadata và chạy lại toàn suite PASS.

Không chạy migration hoặc ghi vào database HRMS. SQL suite chỉ tạo database LocalDB AttendanceImportV2Check_<GUID>, seed fixture, chạy test rồi xóa database đó. Cần chạy ngoài sandbox nếu LocalDB không khởi tạo được trong sandbox.

## Chạy lại từ thư mục repo

```powershell
dotnet build Tests/AttendanceImportChecks/AttendanceImportChecks.csproj --no-restore -p:UseAppHost=false -p:OutputPath=bin/AttendanceSchemaFix/
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll --sql-only
```

Lần đầu cần restore project nếu chưa có assets. LocalDB cần cài đặt và user có quyền tạo database kiểm thử. Không đọc connection string production.

## Performance và giới hạn

Các phép đo trước bản sửa schema: parser streaming 1m dòng khoảng 2,439 giây, peak process 39.399.424 bytes; fixture SQL cũ 10k dòng/batch 5k parse-stage-validate 7,985 giây, import 0,677 giây. Đây là kết quả lịch sử; **chưa đo lại performance SQL sau khi chuyển sang hai bảng metadata**, không dùng các số này để dự đoán throughput production.

Parser không đổi trong bản sửa. Có thể chạy lại benchmark hoặc matrix khi cần:

```powershell
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll --benchmark 1000000
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll --sql-benchmark 10000 --batch-size 5000
./Tests/AttendanceImportChecks/RunPerformance.ps1
# Thêm -Sql để chạy matrix fixture 10/10k/100k/1m × batch 5k/10k/20k.
```

DDL raw/check Nguon/partition/index và topology production chưa được cung cấp đầy đủ. Fixture raw chỉ kiểm tra transaction/dedup, không chứng minh schema raw production tương thích. Chưa chạy toàn bộ matrix SQL 100k/1m hoặc benchmark contention production; điều kiện cấu hình nguồn ghi vẫn giữ nguyên.

## Regression Status polling

PASS HTTP single invocation/deadline/503 Retry-After/no-store/poll interval. PASS SQL Status trong lúc stage/validate chậm và raw bị khóa; 20 GET đồng thời đọc được trạng thái mà không chờ raw batch, job-row lock trả busy có giới hạn và không lộ uncommitted data. PASS cancel giữa batch/validation và toàn bộ SQL suite trước đó. Build project mới: bin/AttendanceStatusFix/. Test dùng LocalDB tạm, không thay đổi HRMS. Chi tiết: ATTENDANCE_IMPORT_STATUS_POLLING.md.
