# API cleanup candidates — updated 24-10-2026

| API | Status | Decision |
|---|---|---|
| `POST /api/cham-cong/import-rows` | Removed with `AttendanceRowsController` after FE cutover and owner confirmation that there are no external consumers | GraphQL `ghiNhanMayChamCongTheoLo` replaces the rows write path |
| `/api/attendance/imports` upload/status/preview/errors/confirm/cancel/retry | Removed with `AttendanceImportController` after FE cutover and owner confirmation that there are no external consumers | File upload/status lifecycle is no longer exposed over REST |
| `batDauDongBoMayChamCong` GraphQL mutation | Retained for compatibility; no local FE call site | Candidate deprecate/remove after GraphQL consumer inventory |
| `ghiNhanMayChamCongTheoLo` GraphQL mutation | Active, 1–2,000 rows, Admin/HR | Current batch write path; no persistent session ledger |

The import DI/Swagger registration used only by these REST controllers was removed. Background worker, parser, repository, SQL objects and file storage are retained pending job/data/dependency review.
