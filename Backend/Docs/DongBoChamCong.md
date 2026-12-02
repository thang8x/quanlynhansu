# Import v2

Xem [API import v2](API_ATTENDANCE_IMPORT_V2.md) và [bản sửa schema theo DDL HRMS](ATTENDANCE_IMPORT_SCHEMA_FIX.md). API rows dưới đây giữ tương thích và đã deprecated.

# Attendance sync Phase 1.0

FE parses the file. Call `batDauDongBoMayChamCong(rows: [AttendanceFrontendRowInput!]!)` with N rows. No workbook, sheet, profile, SDK or file upload is used by this mutation.

```graphql
mutation {
  batDauDongBoMayChamCong(rows: [
    {line: 1, machineNo: 1, user: "000012", time: "01/10/2026 05:48:00", eventType: 1}
  ]) {
    isResults
    message
    data {
      trangThai tongBanGhi soBanGhiMoi soBanGhiTrung soBanGhiLoi soBanGhiChuaMapping
      loi { line maLoi }
    }
  }
}
```

Only `dbo.DuLieuChamCongGoc` is written. `dbo.NhanVienMaChamCong` is read for employee mapping by device/user and inclusive effective dates. No other business tables are queried by this mutation; no audit, staging, dedupe-key, period, outbox or device update is performed. Legacy audit queries/SDK adapters are not part of this Phase 1.0 mutation.

Raw defaults: Nguon=A, MaSuKienNguon=EV001, MaYeuCauBoSung='', LyDo='', DotDongBoId=NULL. Actor comes from JWT. A missing/ambiguous mapping retains the raw punch with MaNhanVien=NULL and increments soBanGhiChuaMapping for new rows. Existing records are skipped and are not backfilled.

Events: numeric/string 1 -> I, 0 -> O, I/O/U unchanged; missing -> U. user must remain a string preserving zeros. time accepts dd/MM/yyyy HH:mm:ss, yyyy-MM-dd HH:mm:ss, ISO seconds with offset/Z; explicit offsets are converted to Vietnam local time. Raw FE status/message are not trusted for validation.

Duplicates: device + user + timestamp to second + event. Check database and request duplicates. Keep different-time punches on the same day. Batches contain at most 2,000 rows; up to 10,000 rows/request. Each batch calls Attendance_V1InsertRows.sql once inside a transaction. SQL materializes the JSON input, removes request duplicates, resolves effective-date employee mappings, and performs INSERT SELECT with NOT EXISTS under TABLOCKX/HOLDLOCK on the raw table. This avoids requiring a second key table, but temporarily blocks other writers/readers without snapshot isolation; measure contention on the actual SQL Server. SQL returns inserted/duplicate/unmapped counts after the set-based insert; the service publishes those counts only after commit. C# retains format validation and normalization so input errors, timezone conversion, and leading zeros remain compatible. No per-row database calls or raw SqlBulkCopy are used by this mutation.

Response has no batch ID, persistent error history or retry-by-ID. Re-send the rows to retry; duplicates already present are skipped. Check data.trangThai, not just HTTP/GraphQL success. Validation errors are returned per line; an SQL batch failure rolls back that batch and marks remaining rows SQL_INSERT_FAILED. Previously committed batches remain. A lost commit acknowledgement can make response counts uncertain; re-import and query the raw table to reconcile.

This mutation no longer depends on AttendanceSync.PersistenceEnabled or auxiliary schema validation. Actual database schema, connection permissions and raw constraints must be valid. With the DDL supplied, Nguon char(1) cannot satisfy the CHECK allowing only MACHINE/MANUAL. Inspect/apply Docs/AttendanceV1.ConstraintFix.review.sql before inserting source A. The API always supplies I/O/U, avoiding the incompatible UNKNOWN default. No migration/constraint alteration was executed by the agent.

Build and checks: dotnet run --project Tests/XepCaChecks --no-restore -p:OutputPath=bin/AttendanceV1Checks/ -- --attendance-preview-checks. No live SQL insertion/concurrency benchmark has been completed in this environment.

SQL regression checks: dotnet run --project Tests/XepCaChecks --no-restore -p:OutputPath=bin/AttendanceSqlChecks/ -- --attendance-sql-checks. These use LocalDB connection-local temp tables only, covering 3,000 rows, reimport, effective dates, ambiguous/missing mappings, defaults and rollback. GraphQL execution timeout is three minutes globally; attendance retains its two-minute cancellation budget. Client and proxy limits are separate.
