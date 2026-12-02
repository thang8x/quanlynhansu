# DB migration plan — attendance import GraphQL batch

## Phase 2 change in this branch

No database migration is required for `ghiNhanMayChamCongTheoLo`: it reuses the current set-based `Attendance_V1InsertRows.sql` path and existing raw/mapping tables. No database object was altered.

## Pre-deploy database check

The supplied DDL says `Nguon char(1)` but lists a CHECK for `MANUAL`/`MACHINE`, while the owner confirmed the valid business codes are `A` (Manual) and `M` (Machine). Verify `sys.columns` and `sys.check_constraints` in the target database. Do not deploy writes until the live CHECK accepts `M`.

## Future resumable session / response replay

A durable idempotency ledger is not present in the verified source inventory. Before adding one, inspect live schemas, FK/index/trigger dependencies, storage TTL/cleanup policy, transaction ownership and concurrent import limits. Any future migration must be additive with a tested rollback and must not change `DuLieuChamCongGoc` or drop existing objects. No migration script is proposed or applied here.
