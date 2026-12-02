# Phase 2 verification report

- Backend build: passed with `dotnet build --no-restore -p:UseAppHost=false -p:OutputPath=obj\phase2-build\` (0 errors).
- `XepCaChecks` build: passed with isolated output under `obj\checks-build` (0 errors).
- Attendance row/preview/API checks: passed, 17 row checks + 24 preview checks + 21 API checks; attendance import parser/storage/API suite also passed, including retired-route absence.
- Verified new GraphQL mutation is present in schema, accepts a valid bounded payload, and rejects 2,001 rows before opening the SQL connection.
- Verified owner-confirmed machine source is `M`.
- SQL Server integration and performance benchmarks remain unverified; the local SQL test could not connect. The production CHECK constraint still needs pre-deploy verification.

## FE cutover verification

- `attendance-import.service.test.ts`: 4/4 passed (GraphQL contract, sequential split at 2,000, row validation, uncertain network outcome without automatic retry).
- `npm.cmd run build`: passed. Vite reported pre-existing refresh-token chunking and >500 kB chunk-size warnings.
- Source scan found no remaining `/api/attendance/imports` or `/api/cham-cong/import-rows` references under `frontend/src`.

- After REST controller removal, AttendanceImportChecks build passed (1 NU1900 audit-network warning plus existing unrelated nullable warnings) and its parser/storage/API checks passed.

## REST cleanup verification

- `AttendanceImportChecks` rebuilt successfully and passed parser/storage checks plus the assertion that the retired REST routes are absent.
- `AttendanceImportChecks --sql-only` could not complete because SQL Server LocalDB was unavailable in this environment (`Cannot create an automatic instance`). No production database was contacted or changed.