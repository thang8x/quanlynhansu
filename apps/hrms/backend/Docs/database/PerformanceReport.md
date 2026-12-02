# Attendance reconciliation performance report

## Measurements available

Prior read-only schema discovery against local DEV SQL Server Express `HRMS` measured:

| Operation | Elapsed |
|---|---:|
| Required 13-table column inventory | 1.283 s |
| Supplementary schema metadata | about 4.5 s |
| Read-only 34-rule catalog | 0.119 s |

These are metadata query timings, not application or attendance-data benchmarks.

## C03/C05 query design

- One set-based self-join returns conflict pairs; no per-employee round trips.
- Each unordered pair is emitted once using the composite `(NgayLamViec, Id)` ordering.
- Period intersection predicates use `[start, end)` and avoid applying functions to source columns.
- `PhanCongCa` has indexes including `(MaNhanVien, ThoiGianBatDau, ThoiGianKetThuc, ...)` and `(MaNhanVien, NgayLamViec)`. Because the preview is period-wide, validate the actual execution plan and IO against representative DEV volume before adding indexes.
- No attendance-row benchmark or execution plan has been collected. Do not treat metadata query timings as evidence of acceptable production latency.

## Future benchmark

After manual DEV procedure deployment, capture `SET STATISTICS IO, TIME ON` and the actual execution plan using representative data volume; record returned pair count, logical reads, CPU, elapsed time, and whether the existing date/employee indexes are used. Do not export employee-level result rows into a report.
