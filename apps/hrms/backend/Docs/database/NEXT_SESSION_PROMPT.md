# Next session handoff

Continue the attendance-reconciliation implementation in `apps/hrms/backend/` from the workspace root.

## Completed in this session

- Read-only schema inventory and rule catalog are in `Docs/database/attendance-schema-inventory.md` and `attendance-rule-catalog.md`.
- Rule mapping, decisions, procedure design, API guide, test cases, and performance status are in the adjacent `BusinessRulesMapping.md`, `RuleConfigurationDecisions.md`, `StoredProcedureDesign.md`, `ApiIntegrationGuide.md`, `ReconciliationTestCases.md`, and `PerformanceReport.md`.
- C03/C05 has a manual SQL procedure script at `Sql/DoiSoatChotCong/sp_DoiSoatCong_KiemTraPhanCong.sql`, plus an HR/Admin-only GraphQL preview registered through the existing DoiSoat service/repository.
- The preview is read-only and does not create a run, persist issues, or gate close. Do not report C03/C05 DONE until integration cases run against an approved DEV database.
- A focused console-check suite exists at `Tests/XepCaChecks` (`--doisoat-checks`); it passed 10 service/auth/cancellation checks after the final code changes.

## Required next actions

1. Review the current diff and run `git diff --check` and `dotnet build`.
2. Validate SQL syntax without deploying; do not auto-apply DDL. Get separate approval before manual DEV deployment.
3. Fix any build/compiler/test issues surgically.
4. Update `ImplementationProgress.md` with measured timings and exact validation output.
5. Enumerate all writers to attendance, schedule, leave, holiday, overtime, and monthly source data before implementing `DataVersion` increments or approvals/close.
6. Continue A→H; use `BLOCKED_SOURCE` or `NEEDS_POLICY_APPROVAL` where sources/thresholds are absent, never false PASS.

## Important constraints

- Local DEV SQL Server is `DESKTOP-PSCJ6AP\SQLEXPRESS`, database `HRMS`; DEBUG uses `DefaultConnection`. Do not use Azure or execute DDL without approval.
- Do not read attendance/person row samples unless specifically authorized and required.
- `DoiSoatCong.TrangThai` currently only permits RUNNING/COMPLETED/FAILED/CANCELLED; no generic queue/idempotency store exists.
- Do not route the existing status-only `ChotCong(id)` through an unsafe partial close implementation.
