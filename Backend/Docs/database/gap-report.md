# Attendance reconciliation - M0 gap report

## Status

M0 schema discovery is complete against the local DEV database `HRMS`. The database contains 34 active rule metadata rows, but their short descriptions do not define every executable threshold, source mapping, or exception policy. A later partial milestone added an HR/Admin-only read-only C03/C05 schedule-overlap preview and a manual SQL procedure script; that procedure has not been applied and the preview is not a reconciliation run or close gate. Separately, `dbo.sp_TinhChamCongHangLoat` was updated for employee-day coverage in local DEV; this calculation does not execute reconciliation rules. See [ImplementationProgress.md](./ImplementationProgress.md).

See [attendance-schema-inventory.md](./attendance-schema-inventory.md) for all 13 table definitions, constraints, indexes, foreign keys, checks, triggers, and stored-procedure dependencies.
See [attendance-rule-catalog.md](./attendance-rule-catalog.md) for the read-only export of the 34 configured rules.

## Verified findings

- All 13 requested tables exist in schema `dbo`; the current inventory contains 213 columns, 20 PK/unique constraints, 7 foreign keys, 39 indexes, 24 CHECK constraints, no table triggers, and 6 distinct relevant stored procedures.
- `QuyTacDoiSoatCong` contains 34 active records across PUNCH (6), TIME (5), SHIFT (5), LEAVE (4), OVERTIME (4), EMPLOYEE (3), SUMMARY (3), and HOLIDAY (4). It stores code/name/group/description/severity/close-blocking/auto-process/order/active fields, but has no structured threshold or rule-expression fields.
- `BangChamCongNgay` already contains `SoPhutTangCa` and `SoPhutTangCaDuyet`; a source for overtime review exists, so an OT-source blocker was not found.
- `DoiSoatCong`, `DoiSoatCongChiTiet`, `DieuChinhChamCong`, `PheDuyetCongBoPhan`, `LichSuChotCong`, `CongThangSnapshot`, and `QuyTacDoiSoatCong` exist. `RowVer` exists on `DoiSoatCongChiTiet`, `DieuChinhChamCong`, and `PheDuyetCongBoPhan`.
- `DoiSoatCong` has `DataVersion`, but its CHECK constraint permits only `RUNNING`, `COMPLETED`, `FAILED`, and `CANCELLED`. No reconciliation-specific `QUEUED`/claim state or idempotency key/store was found. The database does contain `ChamCongImportJob` and related staging tables for attendance-file imports.
- Relevant deployed procedures include `spKiemTraDuLieu`, `sp_TinhBangChamCongNgay`, `sp_TinhChamCongHangLoat`, `sp_TinhChamCongNgayTheoNhanVien`, `sp_BaoCaoCaLamViec_Thang`, and `usp_ChamCongThang`. No procedure named `sp_DoiSoatCong_*` was found. `spKiemTraDuLieu` is already called by existing DoiSoat repository code; its deployed definition filters with `MONTH(NgayLamViec)` and `YEAR(NgayLamViec)`, which is non-SARGable.
- The project uses controllers for REST and Hot Chocolate for GraphQL. A `ChotCong(id)` GraphQL mutation already exists; its service currently changes the period status but does not create the required snapshot/audit workflow. Preserve the existing field and route, and route it through the same safe close operation if implementation proceeds.
- `POLICY_HOD` and the `MaBoPhan` claim-based scope pattern already exist in the leave-query service. Reuse that authorization approach; do not trust a client-supplied department as authority.
- `AttendanceImportWorker` and `IImportJobQueue` implement a durable, SQL-backed attendance-import queue with a session application-lock lease. They are coupled to `ChamCongImportJob` and file-import states; no generic reconciliation worker/queue is registered.

## Source-to-schema mapping

| Source or destination | Verified fields relevant to the contract | Use / limitation |
|---|---|---|
| `dbo.KyChamCong` | `Id`, `Nam`, `Thang`, `TuNgay`, `DenNgay`, `TrangThai` | Period scope and existing lifecycle. Status values are constrained to `O`, `C`, `L`, and `R`; existing service constants currently model only open/closed/locked. |
| `dbo.BangChamCongNgay` | `KyChamCongId`, `NgayChamCong`, `MaNhanVien`, `MaBoPhan`, `BangCaId`, `MaCa`, planned/actual times, `SoLuotQuet`, `SoPhutCongHopLe`, `SoPhutTangCa`, `SoPhutTangCaDuyet`, `SoPhutQuaDem`, `MaLoaiNghiPhep`, `TrangThaiChamCong`, `KiemTraLanThu`, `NgayKiemTraLanCuoi`, `DieuChinhLogRefId`, `YeuCauDoiCaRefId` | Calculated daily attendance and OT summary. Unique key is period + employee + date, so multiple same-day assignments are not represented by this table's unique key. `NgayKiemTraLanCuoi` is now `datetime2(3)` in local DEV. |
| `dbo.PhanCongCa` | `NgayLamViec`, `MaNhanVien`, `MaCa`, `MaLoaiNghiPhep`, `ThoiGianBatDau`, `ThoiGianKetThuc`, `GioCongChuan`, `TrangThai` | Scheduled shifts and overnight ranges. Existing indexes cover department/employee/date and time-range lookups. |
| `dbo.DuLieuChamCongGoc` | `ThoiGianQuet`, `MaNhanVien`, `MaNguoiDungMay`, `MaThietBi`, `Nguon`, `LoaiSuKien`, source event fields | Immutable raw punches. Contract prohibits modifying or deleting these rows. |
| `dbo.NhanVienNghiPhep` | `MaNhanVien`, `MaBoPhan`, `NgayDangKyLichNghi`, `TuNgay`, `DenNgay`, `LoaiNghiPhep`, `SoNgayNghi`, `NgayDuyet`, `TinhTrang` | Leave-range and approval checks. Actual accepted status codes and half-day rules must be verified before rule logic is written. |
| `dbo.NgayLe` | `TuNgay`, `DenNgay`, `Nam`, `LoaiNgayLe`, `TrangThai` | Holiday-range checks. Holiday/weekend overlap policy and applicability still need rule definitions. |
| `dbo.DoiSoatCong` | `KyChamCongId`, `PhamVi`, `LanChay`, `TrangThai`, `DataVersion`, counts, timestamps, actor, error | Run history, but no idempotency token or queued/lease state. |
| `dbo.DoiSoatCongChiTiet` | run ID, employee/department/date/shift, `MaQuyTacId`, severity/status, expected/actual values, `IssueKey`, audit fields, `RowVer` | Issue list/detail and optimistic concurrency. Unique key `(DoiSoatCongId, IssueKey)` supports per-run deduplication, not request-level idempotency. |
| `dbo.QuyTacDoiSoatCong` | rule code/name/group/description/severity/close-block flag/auto-process/order/enabled/update timestamp | The 34 configured metadata rows are exported in [attendance-rule-catalog.md](./attendance-rule-catalog.md); detailed thresholds and executable expressions are absent. |
| `dbo.DieuChinhChamCong` | issue ID, employee/date/shift, adjustment type, proposed in/out/minutes, explanation, status, approver/apply audit | Adjustment lifecycle. Current type/status/time CHECK constraints are recorded in the inventory. |
| `dbo.PheDuyetCongBoPhan` | period, department, approval number, `DataVersion`, status, employee count, approver/time, `RowVer` | Department approvals and version matching. |
| `dbo.LichSuChotCong` | period, action, previous/new status, snapshot version, actor/time/reason | Audit history for close/reopen. |
| `dbo.CongThangSnapshot` | period/version/employee/department, attendance totals, `DataVersion` | Immutable payroll snapshot destination; unique key protects versioned employee rows. |

This mapping is deliberately limited to catalog-confirmed fields. It does not infer employee-effective-date sources, policy values, status meanings, or missing relationships.

## Blockers and decisions

| Level | Finding | Why it blocks implementation | Needed before proceeding |
|---|---|---|---|
| BLOCKER | The 34 active rows provide useful descriptions and severity/close/auto-process flags, but not exact predicates and parameter values. Examples: A04's duplicate window, A05's accepted shift window, B01/B02 tolerance, and B05's required-hours basis are not specified. F01-F03 need authoritative effective-date/department history sources; D02/H03 need leave-approval and weekly-rest/holiday precedence; G01 needs the exact monthly aggregate comparison. | Hard-coding guessed tolerances, source mappings, or work/leave/holiday exceptions could create incorrect payroll outcomes. | Define the missing thresholds, authoritative source fields/statuses, exception behavior, and boundary tests for each affected rule. Keep other rules blocked until their source mapping and acceptance conditions are verified. |
| NEEDS_DECISION | Durable async creation returns `202 Accepted`, but `DoiSoatCong.TrangThai` disallows `QUEUED` and has no reconciliation claim/lease fields. The existing durable queue is specific to attendance-file imports. | Reusing import job rows would couple unrelated job types and lifecycle states. | User authorized generating a review-only reconciliation queue/state migration. Any generated script remains unapplied pending separate approval. |
| NEEDS_DECISION | Mutations require idempotency keys, but no idempotency key/store exists in the database. Per-run `IssueKey` only prevents duplicate issues within a run. | A retry can create duplicate jobs or repeat state transitions. | User authorized generating a review-only idempotency schema/script; its retention and payload-conflict response must be specified in the API contract. |
| DECISION RECEIVED | `DataVersion` exists on runs, approvals, and snapshots, but no source-table triggers were found. | The selected design must update the version atomically with source writes and invalidate affected approvals. | User selected incrementing the version in source writers. Before implementation, enumerate all source writers (API, workers, SQL procedures/imports) and implement the increment/invalidation in each relevant transaction. |
| INTEGRATION REQUIREMENT | Existing GraphQL `ChotCong(id)` only performs a status transition. The new close contract requires validation, concurrency control, snapshot creation, and audit in one transaction. | Leaving the old path unchanged would bypass the new close safeguards. | Preserve the existing GraphQL field and response shape, delegating it to the same safe close workflow as the new REST endpoint. |

## Proposed screen-to-API/GraphQL/SP map

The routes below follow the contract's suggested REST prefix. They remain proposals except for the read-only schedule-overlap GraphQL preview documented in [ApiIntegrationGuide.md](./ApiIntegrationGuide.md); no close, issue-persistence, or job resolver has been created.

| Screen / function | REST proposal | GraphQL fields from contract | SQL / persistence boundary |
|---|---|---|---|
| Schedule conflict preview | — | `phanCongChongCheo(kyChamCongId)` | `dbo.sp_DoiSoatCong_KiemTraPhanCong`; read-only C03/C05 preview only |
| Overview: period list and KPI | `GET /ky-cong`; `GET /ky-cong/{id}/tong-quan` | `danhSachKyChamCong`, `tongQuanDoiSoatCong` | `KyChamCong`; aggregate query and `sp_DoiSoatCong_KiemTraTongHop` after rules are defined |
| Rules / filters | `GET /quy-tac` | `danhSachQuyTacDoiSoat` | `QuyTacDoiSoatCong`; metadata query |
| Run and polling | `POST /lan-chay`; `GET /lan-chay`; `GET /lan-chay/{id}` | `danhSachLanChayDoiSoat`, `chiTietLanChayDoiSoat`, `chayDoiSoatCong` | `sp_DoiSoatCong_TaoLanChay`; background worker; `sp_DoiSoatCong_GhiKetQuaHangLoat` |
| Abnormalities | `GET /bat-thuong`; `GET /bat-thuong/{id}` | `danhSachBatThuongChamCong`, `chiTietBatThuongChamCong` | `DoiSoatCongChiTiet`; list/detail queries with paging and whitelisted sort |
| Adjust attendance | `POST /dieu-chinh`; `GET /dieu-chinh`; `POST /dieu-chinh/{id}/gui-duyet`; `POST /dieu-chinh/{id}/duyet`; `POST /dieu-chinh/{id}/ap-dung` | `danhSachDieuChinhChamCong`, `taoDieuChinhChamCong`, `guiDuyetDieuChinhChamCong`, `duyetDieuChinhChamCong`, `tuChoiDieuChinhChamCong`, `apDungDieuChinhChamCong` | `DieuChinhChamCong`; transactional state transitions and enqueue recalculation |
| Department approval | `GET /phe-duyet-bo-phan`; `POST /phe-duyet-bo-phan` | `danhSachPheDuyetCongBoPhan`, `pheDuyetCongBoPhan` | `PheDuyetCongBoPhan`; HOD scope from authenticated `MaBoPhan` claim |
| Close checklist | `GET /ky-cong/{id}/kiem-tra-chot` | `kiemTraDieuKienChotCong` | `sp_DoiSoatCong_KiemTraDieuKienChot` |
| Close / reopen | `POST /ky-cong/{id}/chot`; `POST /ky-cong/{id}/mo-lai` | `chotCongThang`, `moLaiKyChamCong`, plus existing `ChotCong(id)` | `sp_DoiSoatCong_ChotKy`; `sp_DoiSoatCong_MoLaiKy`; snapshot and audit in one transaction |
| Close history / payroll snapshot | `GET /ky-cong/{id}/lich-su`; `GET /ky-cong/{id}/snapshot` | `lichSuChotCong`, `danhSachPhienBanCongThang` | `LichSuChotCong`, `CongThangSnapshot` |

### Proposed procedure catalog

| Procedure | Purpose | Status at M0 |
|---|---|---|
| `sp_DoiSoatCong_TaoLanChay` | Create run and guard duplicate/in-flight requests | REVIEW-ONLY MIGRATION AUTHORIZED: queued state and idempotency schema |
| `sp_DoiSoatCong_KiemTraLog` | Punch completeness, duplicates, out-of-shift, mapping | BLOCKED: A01-A06 definitions |
| `sp_DoiSoatCong_KiemTraThoiGian` | Late/early/missing/excess time | BLOCKED: B01-B05 definitions |
| `sp_DoiSoatCong_KiemTraPhanCong` | C03/C05 schedule-overlap preview | PARTIAL: read-only script generated; C01/C02/C04, persistence, status interpretation, deployment, and integration tests remain blocked |
| `sp_DoiSoatCong_KiemTraNghiPhep` | Leave and off-day conflicts | BLOCKED: D01-D04 definitions |
| `sp_DoiSoatCong_KiemTraTangCa` | Approved/actual/overlapping OT | BLOCKED: E01-E04 definitions |
| `sp_DoiSoatCong_KiemTraNhanSu` | Hire/leave dates and effective department | BLOCKED: F01-F03 definitions and source mapping |
| `sp_DoiSoatCong_KiemTraTongHop` | Totals, version, duplicate attendance | BLOCKED: G01-G03 definitions |
| `sp_DoiSoatCong_KiemTraNgayLe` | Holiday, compensatory rest, overnight holiday hours | BLOCKED: H01-H04 definitions |
| `sp_DoiSoatCong_GhiKetQuaHangLoat` | Idempotent set-based issue upsert | NEEDS_DECISION: issue refresh/supersede policy |
| `sp_DoiSoatCong_KiemTraDieuKienChot` | Calculate blockers and current approvals | NEEDS_DECISION: blocker/accepted policy |
| `sp_DoiSoatCong_ChotKy` | Lock, validate, snapshot, audit, close atomically | NEEDS_DECISION: close contract and existing mutation integration |
| `sp_DoiSoatCong_MoLaiKy` | Reopen with payroll guard and audit | NEEDS_DECISION: payroll dependency and authorization policy |

No separate procedure per individual rule is proposed. All new scripts, if authorized, will be review-only files using set-based operations and will not be executed automatically.

## CRUD and query optimization proposal

1. Replace `MONTH(NgayLamViec)` / `YEAR(NgayLamViec)` predicates in the existing `spKiemTraDuLieu` with a half-open date range (`>= @TuNgay AND < @DenNgayExclusive`) after confirming legacy callers and period semantics.
2. Keep SQL Server-side sources in SQL Server: use set-based joins/window functions and `INSERT ... SELECT`; do not round-trip existing database rows through C# or `SqlBulkCopy`.
3. Use parameterized commands and existing indexes first. Add or alter indexes only after checking actual predicates, data distribution, and execution plans; do not add speculative indexes or `NOLOCK`.
4. For REST/GraphQL lists, validate paging and use a sort whitelist. Stream large readers and pass cancellation through the service/repository chain.
5. Use short transactions and period-scoped locking for close; generate the snapshot and audit entry atomically. Benchmark large C#-originated batches before selecting `SqlBulkCopy`; small filtered reads/writes should remain regular parameterized CRUD.

## Execution report

- M0 database discovery was read-only against local DEV SQL Server Express `HRMS`; Azure was not contacted. A later authorized local change altered `dbo.sp_TinhChamCongHangLoat` and widened its audit timestamp column.
- Measured catalog time: required 13-table column query **1.283 s**; supplementary schema catalog query **about 4.5 s**; read of 34 rule rows **0.119 s**. Additional verification queries and report generation are not included in that subtotal.
- Generated artifacts: `attendance-schema-inventory.md` and `attendance-rule-catalog.md`.
- No reconciliation backend, REST/GraphQL operation, or executable rule procedure was generated as part of M0; those remain paused at the M0 rule-policy gate. A separate batch attendance calculation script is recorded in [ImplementationProgress.md](./ImplementationProgress.md).
