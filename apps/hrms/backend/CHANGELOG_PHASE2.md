# Phase 2 changelog

- Set the shared machine raw-source code to `M`; owner-confirmed mapping is `A` = Manual, `M` = Machine.
- Added `ghiNhanMayChamCongTheoLo`, a synchronous GraphQL mutation capped at 2,000 rows and protected by the existing Admin/HR roles. Actor comes from the authenticated principal.
- Reused existing normalization, validation, transaction handling and `Attendance_V1InsertRows.sql` set-based write path. No per-row SQL insert loop or raw-file upload was added.
- Documented the actual mutation in `Docs/GRAPHQL_CONTRACT.md` and the DDL discrepancy/cleanup decisions in audit docs.
- Removed the two attendance import REST controllers after FE cutover and owner confirmation that there are no external consumers. Kept legacy worker/service/SQL objects pending job/data/dependency review. No migration or SQL DROP was run.
- Limitation: retry is protected from duplicate attendance inserts by business-key deduplication, but there is no durable batch receipt to replay original response counts.
- Deployment check: verify live `CK_DuLieuChamCongGoc_Nguon` accepts `M`; the pasted DDL CHECK literals conflict with the owner-confirmed one-character mapping.
- Removed `AttendanceRowsController`, `AttendanceImportController` and their DI/Swagger registration after FE cutover and owner confirmation. Legacy parser/worker/repository/SQL remain pending job/data dependency review.
- Rollback: redeploying an earlier app version requires restoring the removed controller/registration files from source history; coordinate with the FE build. Do not modify database schema.
