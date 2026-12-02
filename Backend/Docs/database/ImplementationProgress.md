# Attendance reconciliation implementation progress

## Current milestone

**C03/C05 — PARTIAL, not DONE/TESTED.**

- Verified source: `dbo.PhanCongCa` schedule identity/date/employee/department/shift/status/start/end fields and `dbo.KyChamCong.Id/TuNgay/DenNgay`.
- Generated `dbo.sp_DoiSoatCong_KiemTraPhanCong` for C03/C05 as a manual, read-only deployment script.
- Added HR/Admin-only GraphQL preview query `phanCongChongCheo`; cancellation is forwarded to ADO.NET.
- Same-date intersections produce distinct C03 and C05 preview rows. Preview does not persist issue rows or gate period closing.
- Script has not been deployed; database integration cases have not been run.

## Batch attendance calculation

- Updated the existing `dbo.sp_TinhChamCongHangLoat` in local DEV `HRMS` using [Alter_sp_TinhChamCongHangLoat.sql](../../Sql/TinhChamCong/Alter_sp_TinhChamCongHangLoat.sql). The procedure builds employee-day coverage from `NhanVien` employment dates, uses effective `NhanVienCongViec` history for department scope, and assigns no representative `BangCaId` when multiple shifts exist.
- Applied [Alter_BangChamCongNgay_NgayKiemTraLanCuoi.sql](../../Sql/TinhChamCong/Alter_BangChamCongNgay_NgayKiemTraLanCuoi.sql); existing `date` values were preserved at midnight while the column was widened to `datetime2(3)`.
- Added [Rollback_sp_TinhChamCongHangLoat.sql](../../Sql/TinhChamCong/Rollback_sp_TinhChamCongHangLoat.sql), which restores the captured prior procedure and refuses to downgrade the audit timestamp if doing so would lose time values. It has not been run.
- Local DEV validation: preview executed successfully with row output suppressed; official-write path executed inside an outer transaction and the transaction was rolled back.
- This calculation does not execute or persist the 34 reconciliation rules. `sp_TinhChamCongNgayTheoNhanVien` was not changed.
- Remaining gaps: 480 standard minutes is retained from the existing behavior; leave approval/partial-day policy and weekly-rest source are unresolved; there is no request idempotency key or source `DataVersion` for this procedure. The local smoke tests did not exercise the full synthetic case matrix.

## Rule counts

| Status | Count | Rules |
|---|---:|---|
| DONE/TESTED | 0 | — |
| PARTIAL | 2 | C03, C05 |
| BLOCKED_SOURCE / NEEDS_POLICY_APPROVAL | 32 | A01–A06, B01–B05, C01–C02, C04, D01–D04, E01–E04, F01–F03, G01–G03, H01–H04 |

Rule-level sources and exact blockers are in [BusinessRulesMapping.md](./BusinessRulesMapping.md). Configuration decisions are in [RuleConfigurationDecisions.md](./RuleConfigurationDecisions.md).

## Architecture and safety blockers

- `DoiSoatCong.TrangThai` permits only RUNNING/COMPLETED/FAILED/CANCELLED; it has no queued/partial/blocked/lease state.
- No reconciliation idempotency store exists. Review-only migrations were authorized but are not part of this milestone.
- Source `DataVersion` increments have not been implemented. All relevant writers (API, workers, imports, and SQL procedures) must be enumerated before version-bound approvals or closing are safe.
- Existing `ChotCong(id)` still uses the legacy status-only transition; it must not be presented as the new atomic snapshot/approval close flow.
- Approved OT source, weekly-rest policy/source, device mapping effective dates, and some effective HR history/status semantics remain to be verified.

## Validation and timing

- `dotnet build HrmsApi.csproj --no-restore`: passed in 6.99 s; 0 errors and 17 warnings in existing code. No warning is reported for the new service/repository/DTO; `Program.cs` warnings are in the pre-existing model-state handler.
- `dotnet run --project Tests\XepCaChecks\XepCaChecks.csproj --no-restore -- --doisoat-checks`: 10 focused checks passed in 7.16 s (HR/Admin access, HOD/anonymous denial, invalid ID, repository parameter forwarding, cancellation).
- The C03/C05 script parsed against the local DEV SQL Server in `NOEXEC` mode; it was not deployed or executed.
- The separate batch attendance procedure was altered in local DEV and its preview/write paths were smoke-tested as recorded above.
- `Tests\TinhChamCongChecks`: 58 existing API/result-mapping contract checks passed; these do not replace the missing synthetic SQL case matrix.
- `git diff --check`: passed.
- Previously measured schema-query timings are in [PerformanceReport.md](./PerformanceReport.md).

## Next

1. Run targeted compile/build and source checks, then record exact outcomes.
2. Review and manually deploy the C03/C05 script only to approved DEV; run all cases in [ReconciliationTestCases.md](./ReconciliationTestCases.md).
3. Enumerate source writers and implement transactional period-version increments before any persisted run/approval.
4. Continue with A→H in order, independently implementing only fully mapped groups; keep policy/source gaps blocked.
5. Design issue persistence and close lifecycle only after run-state, idempotency, versioning, and required authorizations are resolved.
