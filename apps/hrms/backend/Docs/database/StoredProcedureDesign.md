# Attendance reconciliation stored-procedure design

## Generated script

`Sql/DoiSoatChotCong/sp_DoiSoatCong_KiemTraPhanCong.sql` defines `dbo.sp_DoiSoatCong_KiemTraPhanCong @KyChamCongId`.

- Read-only set-based query for C03 and C05.
- Returns both rule codes for same-date overlapping pairs.
- Uses half-open intervals and intersects candidate intervals with the period.
- Uses the verified `KyChamCong`, `PhanCongCa`, and rule-source columns.
- Does not use `NOLOCK`, cursor, or `MONTH()/YEAR()` on date columns.
- The procedure was generated as a manual deployment artifact only; it has not been applied to any database.

## Not included yet

No run creation, queue claim, issue upsert/supersede, close gate, snapshot, approval, adjustment, or reopen procedure is generated. The current run status CHECK constraint has no `QUEUED`, `PARTIAL`, or `BLOCKED` values; the run lacks a request key/lease; and source version increments are not implemented across writers. A safe end-to-end job cannot be built on an invented version or by reusing the import queue.

New procedures for other groups remain blocked according to [BusinessRulesMapping.md](./BusinessRulesMapping.md). All eventual procedure scripts require review and manual migration approval; the application does not apply DDL.
