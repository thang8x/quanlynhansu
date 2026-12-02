# SQL cleanup candidates

No SQL object was removed or altered.

| Object / group | Evidence in source | Decision |
|---|---|---|
| `dbo.DuLieuChamCongGoc` | Primary business source, written by row and legacy sync paths | Keep |
| `Attendance_V1InsertRows.sql` | Used by GraphQL/REST row insert service; set-based dedup, mapping and insert | Keep |
| `Attendance_*Batch*`, `Attendance_Bulk*`, `Attendance_Stage*`, `Attendance_*Error*`, outbox SQL | Called by legacy sync/import services and retry/recalculation flow | Keep until callers and deployed jobs are audited |
| `ImportV2_*.sql` and import metadata/staging objects | Called by file-job REST service/repository and worker code | Candidate cleanup only after file API cutover, job recovery review and external dependency check |
| `Attendance_V1ExistingRaw.sql`, `Attendance_V1Mapping.sql`, `Attendance_V1Lock.sql` | No direct call from current `InsertRowsAsync` found | Candidate unused; verify reflection/name-based calls and deployment scripts before removal |

The target database has not been queried. No DROP proposal is executable; inspect live dependencies and backup/rollback requirements first.
