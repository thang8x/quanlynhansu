# Attendance import Phase 2 — audit status

Chi tiết dependency và SQL candidates: [Docs/attendance-import-phase2-audit.md](Docs/attendance-import-phase2-audit.md), [SQL_CLEANUP_CANDIDATES.md](SQL_CLEANUP_CANDIDATES.md).

- `Nguon`: owner xác nhận `A` = Manual, `M` = Machine; module ghi máy dùng `M`.
- Thêm mutation GraphQL `ghiNhanMayChamCongTheoLo`, tối đa 2.000 dòng/request, dùng quyền Admin/HR và actor từ principal.
- FE đã chuyển sang Apollo, gửi tuần tự từng lô. Repo FE không còn call site REST import.
- Đã gỡ REST routes `/api/cham-cong/import-rows` và `/api/attendance/imports` sau xác nhận không có consumer ngoài hai repo. Không gỡ REST API HRMS khác.
- Insert/dedup/map vẫn dùng `Attendance_V1InsertRows.sql` theo tập hợp; không thêm migration/session ledger. Retry không tạo duplicate bản ghi nhưng không replay response lần đầu.
- Live SQL chưa được truy vấn. DDL gửi trước ghi CHECK literals `MANUAL`/`MACHINE` trong khi `Nguon char(1)`; cần xác minh constraint thực tế trước deploy. Không có migration/cleanup SQL nào chạy.
- File worker, parser, repository và SQL của file import được giữ lại: worker chưa đăng ký host trong Program, nhưng cleanup sâu cần đánh giá job/data/dependencies trước.
