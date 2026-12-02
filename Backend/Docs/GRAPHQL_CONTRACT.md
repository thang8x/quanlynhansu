# GraphQL contract — attendance rows batch

## Current endpoint

The module uses Hot Chocolate. A new synchronous mutation `ghiNhanMayChamCongTheoLo` accepts at most 2,000 normalized attendance rows per request. Authorization follows existing GraphQL roles (Admin/HR); actor identity is read from the authenticated principal. The resolver calls the existing `AttendanceSyncService.InsertRowsAsync` and returns the existing `ActionResults<AttendanceInsertResult>` envelope.

```graphql
mutation {
  ghiNhanMayChamCongTheoLo(rows: [
    { line: 1, machineNo: 1, user: "000012", time: "24/10/2026 08:00:00", eventType: 1 }
  ]) {
    isResults
    message
    data {
      trangThai
      tongBanGhi
      soBanGhiMoi
      soBanGhiTrung
      soBanGhiLoi
      soBanGhiChuaMapping
      loi { line maLoi }
    }
  }
}
```

The frontend must split larger imports into sequential mutations. The backend normalizes each row for precise validation errors, then sends accepted rows to `Attendance_V1InsertRows.sql`, where request deduplication, employee mapping, database deduplication, and insert are set-based in one transaction per 2,000-row batch. No raw files are sent.

`Nguon` is `M` for machine attendance and `A` for manual attendance, as confirmed by the system owner. The DDL excerpt previously supplied has a conflicting CHECK definition (`MANUAL`/`MACHINE` on `char(1)`); verify the live constraint before deployment.

## Retry behavior and limits

Business-key deduplication prevents a retry from inserting duplicate attendance rows. This mutation does not have a durable batch receipt/response ledger, so a retry after a committed batch but lost response returns duplicate counts rather than replaying the original response. Do not present this as exact batch idempotency. Stable client keys, resumable sessions, and replayed results require a separately audited persistent ledger and additive migration.

The existing `batDauDongBoMayChamCong` operation remains for compatibility. REST import endpoints are not removed because the FE repository still has active call sites; cutover and consumer inventory must precede removal.
