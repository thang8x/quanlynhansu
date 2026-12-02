# Changelog: Attendance Import v2

## Sửa schema theo DDL HRMS ngày 22/10/2026

- Sửa toàn bộ truy vấn ImportV2_* và SqlBulkCopy dùng ChamCongImportStaging thay cho ChamCongImportStagingV2; cột MaMay, MaNhanVien và DuLieuGoc nvarchar(1000) đúng DDL.
- Cập nhật ChamCongImportJob.TrungLap là tổng duplicate-file + already-exists. Counters chi tiết, ownership/checkpoint/retry ở ChamCongImportJobMetadata, mã người dùng/event ở ChamCongImportStagingMetadata, có migration bổ sung rõ ràng.
- Tạo job + metadata, stage + metadata/checkpoint, import + outcomes/counters được transaction bảo vệ. Transition khóa job trước metadata để giữ confirm đồng thời an toàn.
- Thêm preflight schema trả 503 ATTENDANCE_IMPORT_SCHEMA_MIGRATION_REQUIRED nếu thiếu migration, tránh truy vấn cột không tồn tại. Không tự đổi hoặc chạy DDL trên HRMS.
- Migration giữ nguyên cột/kiểu/nullability/dữ liệu hiện hữu, thêm metadata và index; dừng nếu phát hiện staging trùng job/line, không tự xóa.
- Fixture kiểm thử được chép độc lập từ đúng DDL người dùng gửi; kiểm tra schema trước/sau migration, dữ liệu cũ, MaMay/TrungLap/độ dài raw, ownership, concurrency, rollback, retry và retention.
- Cập nhật hướng dẫn API/schema-fix/rollback. Không dùng hoặc tự chuyển dữ liệu từ ChamCongImportStagingV2 đã tạo bởi bản trước.

Chi tiết triển khai: [ATTENDANCE_IMPORT_SCHEMA_FIX.md](ATTENDANCE_IMPORT_SCHEMA_FIX.md). Script cần review/apply: [AttendanceImportV2.Migration.sql](AttendanceImportV2.Migration.sql).

## Chức năng giữ nguyên

REST upload .dat → preview → confirm, status/errors/cancel/retry; UTF-8 TSV có header theo mẫu người dùng; streaming SHA256; queue SQL/session lock; SqlBulkCopy theo batch; authorization theo chủ job. API JSON/GraphQL cũ giữ contract và đánh dấu deprecated.

DDL raw/CHECK Nguon chưa được xác nhận đầy đủ; cấu hình RawSchemaVerified/Source/SourceEvent trước ghi dữ liệu production vẫn cần review riêng.

## Sửa Status bị chờ khóa khi caller polling

Worker không giữ khóa job suốt tác vụ nặng; parse kiểm tra cancel tại checkpoint/READY và rollback nếu cần. Bỏ lần scan counters sau khi đã khóa COMPLETED. Status chỉ gọi service một lần, timeout riêng 5 giây/chờ khóa 1 giây, trả 503 + Retry-After khi bận; no-store và polling header. Test giữ khóa raw/staging, 20 GET đồng thời và cancel trong batch đều PASS. Không thay đổi schema. Xem ATTENDANCE_IMPORT_STATUS_POLLING.md.
