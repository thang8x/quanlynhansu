# Các điểm cần xác nhận

- Đã có DDL ChamCongImportJob và ChamCongImportStaging: source/migration/tests đã sửa theo hai bảng này. Xem ATTENDANCE_IMPORT_SCHEMA_FIX.md.
- DDL hiện tại không có ownership/checkpoint/retry/mã người dùng/event. Migration bổ sung hai bảng metadata rõ ràng và giữ nguyên cột/dữ liệu hai bảng chính; cần review/apply trước khi chạy bản sửa.
- Job lịch sử không có bằng chứng chủ sở hữu không được tự gán owner hoặc tự enqueue. Cần quy trình đối chiếu nếu muốn chuyển các job cũ.
- Nếu đã có ChamCongImportStagingV2 từ script trước, cần review job ID/ownership trước chuyển dữ liệu; bản sửa không tự đọc/ghi/copy/drop bảng đó.
- Đã nhận mẫu TSV có header MaThietBi, MaNguoiDungMay, MaNhanVien, ThoiGianQuet, LoaiSuKien. UTF-8, giờ local đến giây; cần file xuất thực tế để xác nhận encoding/header order.
- Chưa có DDL đầy đủ DuLieuChamCongGoc và CHECK Nguon. Không tự sửa CHECK; mặc định confirm vẫn yêu cầu RawSchemaVerified cùng Source/SourceEvent đã review.
- Khóa dedup giữ thiết bị + người dùng máy + giây + event theo writer cũ; mẫu không có ID event riêng. Scope chi nhánh chưa có contract, hiện dùng owner job.
- Chưa xác nhận số instance, shared storage và cơ chế mở partition production. Không tự sửa partition hoặc dùng disk riêng cho nhiều instance.
- Cần benchmark SQL trên schema/index/partition production, các batch 5k/10k/20k và mức đồng thời thực tế. Benchmark parser/fixture không phải SLA.
- Cần thống nhất vòng đời staging/job audit và các job READY bị bỏ quên; hiện retention chỉ xóa file terminal.
