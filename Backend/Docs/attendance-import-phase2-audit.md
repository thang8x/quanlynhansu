# Audit report — attendance import Phase 2

Ngày cập nhật: 24-10-2026. Phạm vi: `HrmsApi` và FE sibling `HrmsFontEnd`. DDL production chưa được truy vấn trực tiếp.

## Hiện trạng và hợp đồng

- GraphQL server: Hot Chocolate 16.6.6, resolver conventions ở `RootMutations`/type extensions. Mutation `ghiNhanMayChamCongTheoLo` nhận `AttendanceFrontendRow` list, giới hạn 1–2.000 rows, chỉ role Admin (`0`) và HR (`3`). Actor lấy từ authenticated principal.
- FE `attendance-import.service.ts` dùng Apollo; chunk tuần tự tối đa 2.000 rows. Không gửi raw file. Network/GraphQL failure không tự retry; UI báo trạng thái chưa xác định.
- Ghi vẫn qua `AttendanceSyncService.InsertRowsAsync` và `Attendance_V1InsertRows.sql`: C# validate từng dòng, SQL materialize JSON, `ROW_NUMBER` dedupe trong request, map theo ngày hiệu lực, khóa bảng raw khi so sánh, rồi `INSERT SELECT` set-based trong transaction. Không có insert DB từng dòng. Không thêm `SqlBulkCopy`/staging table chưa được xác minh.
- Business dedupe hiện tại: `MaThietBi + MaNguoiDungMay + ThoiGianQuet + LoaiSuKien`; SQL giữ các bản ghi khác thời điểm. Chưa có unique index/ledger được xác nhận live. Retry ngăn duplicate row nhưng không replay thống kê response cũ.
- Owner xác nhận `Nguon`: `A` = Manual, `M` = Machine; `AttendanceSyncConstants.RawSource` là `M`.

## REST API đã gỡ

| Route/controller | Caller/dependency | Hành động |
|---|---|---|
| `POST /api/cham-cong/import-rows`, `AttendanceRowsController` | FE đã chuyển GraphQL; owner xác nhận không có consumer ngoài repo | Controller đã xóa; test xác nhận route không còn |
| `/api/attendance/imports` upload/status/preview/errors/confirm/cancel/retry, `AttendanceImportController` | FE đã chuyển GraphQL; owner xác nhận không có consumer ngoài repo | Controller đã xóa; API docs được đánh dấu retired |

Không sửa/xóa REST API ngoài attendance import.

## File-import code và SQL còn lại

- `AttendanceImportService`, `AttendanceImportRepository`, parser, storage, worker, `ImportV2_*.sql`, metadata/staging objects vẫn còn. `AddHostedService<AttendanceImportWorker>()` đã comment; registration chỉ phục vụ REST controller đã bỏ được gỡ khỏi `Program.cs`.
- Tests vẫn gọi service/parser/repository trực tiếp. Không có bằng chứng live về job dang dở, dữ liệu staging hoặc SQL Agent job. Vì vậy các file/service/SQL này là cleanup candidates, chưa xóa.
- Các V1 helper SQL chưa được `InsertRowsAsync` gọi trực tiếp cần rà soát dynamic/name-based references trước khi xóa.

## Schema SQL và deployment check

DDL owner gửi nêu `Nguon char(1)`, PK clustered `(ThoiGianQuet, Id)` trên partition scheme, `ThoiGianQuet datetime2(0)`, `MaThietBi int`, `MaNguoiDungMay char(6)`, `MaNhanVien char(6)`, cùng event/source metadata. DDL đó ghi CHECK `MANUAL`/`MACHINE`, không khớp `char(1)` và mapping owner vừa xác nhận (`A`/`M`). Mapping code đã cập nhật; trước deploy cần đối chiếu `sys.columns`/`sys.check_constraints` live. Không đổi schema/CHECK tự động.

## Migration và cleanup

Không thêm migration và không DROP database object. Session-resume hoặc replay idempotency cần batch receipt ledger bền vững; chưa có DDL/staging live đủ để thiết kế migration an toàn. Danh sách candidates, rủi ro và dependency notes ở `API_CLEANUP_CANDIDATES.md` và `SQL_CLEANUP_CANDIDATES.md`.

## Verification

- Backend build và GraphQL attendance checks đã chạy; chi tiết trong `TEST_REPORT.md`.
- FE service tests (4) và production build pass; bundle warnings được ghi trong test report.
- SQL Server integration, DDL live verification và performance benchmark chưa chạy.
