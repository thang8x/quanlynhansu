# Attendance reconciliation test cases

## C03/C05 SQL procedure

The script has not been deployed, so these integration cases are specified but not yet executed:

1. Two active timed assignments for one employee with a positive interval intersection: one C03 row; also C05 when both `NgayLamViec` values match.
2. Same-day assignments with one interval ending exactly when the other starts: no C03/C05 result.
3. Different employees with intersecting intervals: no result.
4. Cancelled status `5`, off-day code `DO000`, leave-coded rows, missing endpoints, or end <= start: excluded.
5. Same-day overlap: both C03 and C05 appear with the same pair/evidence.
6. Cross-midnight intervals that intersect: detected without clipping at midnight.
7. Assignment starts before the period but ends during it: detected.
8. Missing period ID: SQL error `DOISOAT_KY_NOT_FOUND`; no success-shaped empty result.
9. Read-only behavior: source rows and reconciliation/run/approval/snapshot tables remain unchanged.

## Validation performed

- `DoiSoatCongChecks` passed 10 checks for HR/Admin access, denial for HOD without department scoping, input validation, repository dispatch, and cancellation behavior without connecting to SQL.
- Application build and source-level checks are recorded in [ImplementationProgress.md](./ImplementationProgress.md).
- No live attendance records were read, modified, or used to claim test coverage.
