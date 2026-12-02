# Sửa tương thích schema import chấm công

Bản trước tham chiếu các cột từ thiết kế v2 và dùng staging riêng, trong khi HRMS có hai bảng khác. Bộ test trước tạo bảng theo migration mới nên đã bỏ sót lỗi tương thích. Bản sửa dùng DDL người dùng cung cấp ngày 22/10/2026 làm fixture độc lập trước khi chạy migration.

## Mapping đã sửa

| Dữ liệu | Bảng/cột thực tế |
|---|---|
| Tổng dòng/hợp lệ/lỗi/đã nhập | ChamCongImportJob.TongDong/HopLe/Loi/DaImport |
| Tổng trùng trong file và đã có DB | ChamCongImportJob.TrungLap |
| Mã nhân viên trong file | ChamCongImportStaging.MaNhanVien, char(6) |
| Mã thiết bị | ChamCongImportStaging.MaMay, varchar(30); nhận giá trị chuỗi từ MaThietBi trong file |
| Thời gian chấm | ChamCongImportStaging.ThoiGianChamCong, datetime2(0) |
| Dòng nguồn | ChamCongImportStaging.DuLieuGoc, nvarchar(1000); cắt phần hiển thị lỗi ở 1.000 ký tự |
| Trạng thái/lỗi từng dòng | ChamCongImportStaging.TrangThai/ThongBaoLoi |

Không còn dùng ChamCongImportStagingV2 cho luồng import mới. Không thêm MaThietBi/MaChamCong/LoaiSuKien/ImportedAt vào bảng staging hiện hữu; không thêm CreatedBy/FileSize/LastProcessedLine/UpdatedAt vào bảng job hiện hữu.

## Vì sao có migration metadata

Hai DDL hiện tại không có ownership, checkpoint, số lần retry, thời điểm retry, mã người dùng máy hoặc loại sự kiện. Các thông tin này vẫn cần để giữ phân quyền theo chủ job, resume an toàn và ghi dữ liệu gốc đúng. Chúng được khai báo công khai trong **hai bảng bổ sung**, thay vì giả định đã có trên hai bảng hiện hữu:

- ChamCongImportJobMetadata: ImportJobId, FileSize, CreatedBy, ParserId, RawSource, SourceEvent, CorrelationId, LastProcessedLine, TrungTrongFile, DaTonTai, UpdatedAt, ConfirmedBy, ConfirmedAt, AttemptCount, NextAttemptAt, FileDeletedAt.
- ChamCongImportStagingMetadata: ImportJobId, SoDong, MaNguoiDungMay, LoaiSuKien, ImportedAt.

TrungLap là tổng; hai counters chi tiết ở metadata phục vụ response API duplicateInFile/alreadyExists mà không đổi contract frontend. MaNhanVien staging giữ giá trị file; nếu mapping DB không khớp, dòng thành INVALID, không tự thay sang nhân viên khác.

Tạo job + metadata cùng transaction. Bulk staging + metadata + checkpoint cùng transaction. Ghi raw + trạng thái staging + metadata + counters cùng transaction mỗi batch. Thứ tự khóa luôn job trước metadata ở transition, tránh deadlock khi hai client confirm đồng thời.

## Cách cập nhật database đã có hai bảng

1. Dùng source hiện tại và review **AttendanceImportV2.Migration.sql đã sửa**.
2. Chạy script trên database đích theo quy trình triển khai. Khi hai bảng đã tồn tại đúng DDL, script giữ nguyên toàn bộ cột, kiểu, nullability và dữ liệu; chỉ tạo metadata cùng các index phục vụ job/preview/checkpoint. Không cần xóa/tạo lại hai bảng.
3. Script chạy lại được. Nếu staging đang có nhiều dòng trùng (ImportJobId, SoDong), script dừng và rollback; không tự xóa dữ liệu để tạo unique index.
4. Deploy bản mới. Thiếu migration hoặc schema không khớp trả 503 với mã ATTENDANCE_IMPORT_SCHEMA_MIGRATION_REQUIRED trước khi chạy truy vấn nghiệp vụ.
5. Tạo một upload mới và kiểm tra preview. Job cũ không có bằng chứng ownership sẽ không tự gán người sở hữu hoặc tự đưa vào queue. Muốn chuyển job cũ cần review ownership, parser/source và checkpoint cụ thể, không tự backfill.

Nếu đã chạy script sai cũ và có ChamCongImportStagingV2, bản sửa không đọc/ghi bảng đó và không tự drop/copy dữ liệu. Cần đối chiếu các job đang dở trước khi xử lý thủ công.

Không có migration nào được agent chạy trên HRMS trong phiên sửa này. Script chỉ được chạy trên LocalDB tạm để kiểm thử.

DDL DuLieuChamCongGoc/CHECK Nguon vẫn chưa được cung cấp đầy đủ; điều kiện cấu hình RawSchemaVerified/Source/SourceEvent khi confirm giữ nguyên.

## Kiểm tra hồi quy

Fixture độc lập: Tests/AttendanceImportChecks/Fixtures/ExistingImportSchema.sql.

```powershell
dotnet build Tests/AttendanceImportChecks/AttendanceImportChecks.csproj --no-restore -p:UseAppHost=false -p:OutputPath=bin/AttendanceSchemaFix/
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll
dotnet Tests/AttendanceImportChecks/bin/AttendanceSchemaFix/AttendanceImportChecks.dll --sql-only
```

SQL suite tạo database LocalDB tạm riêng, tạo đúng hai bảng theo DDL gửi trong hội thoại, seed dữ liệu lịch sử, chạy migration hai lần rồi kiểm tra: không đổi cột/kiểu/width/nullability; giữ dữ liệu cũ; dùng đúng TrungLap, MaMay, nvarchar(1000); scope; checkpoint; confirm đồng thời; chống trùng; rollback/retry. Không dùng connection string HRMS.
