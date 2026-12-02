# API phân công ca manual bằng mảng

Endpoint: `POST /graphql`. Gửi JWT trong `Authorization: Bearer <token>` như các mutation xếp ca hiện có.

```graphql
mutation PhanCongCaManual($danhSach: [PhanCongCaManualInput!]!) {
  phanCongCaManual(danhSach: $danhSach) {
    isResults
    message
    data {
      tongSo
      soThemMoi
      soCapNhat
      danhSach { viTri id ngayLamViec maNhanVien maCa thaoTac }
    }
  }
}
```

Variables mẫu (thay `12345` bằng Id lịch thực tế của nhân viên 000002):

```json
{
  "danhSach": [
    {
      "id": null,
      "ngayLamViec": "2026-11-04",
      "maNhanVien": "000001",
      "maCa": "M6",
      "maBoPhan": "01",
      "maChucVu": "CV01",
      "thoiGianBatDau": "2026-11-04T06:00:00Z",
      "thoiGianKetThuc": "2026-11-04T12:00:00Z"
    },
    {
      "id": 12345,
      "ngayLamViec": "2026-11-04",
      "maNhanVien": "000002",
      "maCa": "N1",
      "maBoPhan": "01",
      "maChucVu": "CV01",
      "thoiGianBatDau": "2026-11-04T22:00:00Z",
      "thoiGianKetThuc": "2026-11-05T06:00:00Z"
    }
  ]
}
```

`ngayLamViec` là scalar `LocalDate` (`YYYY-MM-DD`); hai mốc thời gian là `DateTime` như các API xếp ca hiện có. Ngày của mốc bắt đầu sau khi GraphQL parse phải trùng `ngayLamViec`. Dịch vụ không tự lấy giờ trong CaLamViec hoặc cộng thêm ngày: ca qua đêm phải gửi sẵn ngày kết thúc kế tiếp. Chấp nhận thời gian bằng nhau cho lịch không có giờ làm; từ chối kết thúc trước bắt đầu và phần lẻ dưới giây để tránh SQL datetime tự làm tròn.

## Quy tắc thêm/sửa

- `id = null` hoặc bỏ `id`: thêm mới, lấy Id từ `dbo.XepCa_PhanCongCaSequence` hiện có. Không dùng MAX(Id)+1.
- `id > 0`: cập nhật đúng một bản ghi hiện có. Id không tồn tại trả lỗi, không tự thêm mới. Id 0/âm hoặc lặp trong mảng bị từ chối.
- `maNhanVien` bắt buộc ở mỗi dòng. Khi sửa, mã phải khớp chủ sở hữu của Id; API không đổi nhân viên của lịch.
- Có thể đổi `ngayLamViec` khi sửa. Nếu Id trùng ở nhiều ngày do khóa phân vùng `(Id, NgayLamViec)`, trả lỗi ambiguous thay vì cập nhật nhiều bản ghi.
- Chỉ sửa lịch ở trạng thái `1` hoặc `2`, giống luồng cập nhật hiện có; trạng thái xác nhận `3`, khóa `4`, hủy `5` không cho phép sửa.
- Không cho hai dòng cùng nhân viên/ngày, trùng lịch đang tồn tại hoặc chồng thời gian, kể cả ca qua đêm. Các dòng đang sửa được bỏ khỏi vị trí cũ khi kiểm tra trạng thái cuối của batch. Lịch hủy không chiếm ngày/giờ.
- Kiểm tra sự tồn tại của nhân viên, ca, bộ phận/chức vụ nếu có. Lấy bộ phận, chức vụ và mốc thời gian từ FE; không ghi đè bằng công việc/giờ ca trong danh mục. Luồng manual này không tự chạy thuật toán xoay ca hoặc đổi trạng thái theo định biên.
- Mã được trim, viết hoa, kiểm tra chiều dài và ký tự; không cắt chuỗi quá dài. `maBoPhan`, `maChucVu` cho phép null; bỏ trường hoặc gửi null sẽ lưu NULL, kể cả khi cập nhật.
- Tối đa 10.000 dòng/request. Một dòng lỗi làm rollback toàn bộ mảng; trả `isResults=false`, `message` và `data=null`. Khi thành công, `viTri` là index bắt đầu từ 0, `thaoTac` là INSERT/UPDATE và danh sách giữ thứ tự đầu vào.

| Trường | Thêm mới | Cập nhật |
| --- | --- | --- |
| GioCongChuan | 8 | 8 |
| HeSoCa | 1 | 1 |
| TrangThai | 1 | 1 |
| NguonPhanCong | M | M |
| ToanCa / IsLocked | true / true, theo giá trị tạo manual hiện có của project | Giữ nguyên |
| MaLoaiNghiPhep / MaNhanVienThaThe / GhiChu | NULL | Giữ nguyên |
| CreatedAt / CreatedBy | Giờ nghiệp vụ UTC+7 / tài khoản đăng nhập | Giữ nguyên |
| UpdatedAt / UpdatedBy | NULL | Giờ nghiệp vụ UTC+7 / tài khoản đăng nhập |

Cờ IsLocked khi tạo mới giữ convention manual hiện có; khóa nghiệp vụ được kiểm tra bằng TrangThai=4 như API update hiện tại.

## Cách xử lý và triển khai

Repository dùng một connection và transaction của UnitOfWork. Tạo schema bảng tạm cố định, nạp toàn bộ mảng vào `#ManualAssignmentRows` bằng `SqlBulkCopy` với batch size 1.000, sau đó validation, UPDATE và INSERT theo tập hợp trong một command SQL. Đây là bulk upsert qua staging; bước ghi vào bảng nghiệp vụ là INSERT SELECT, không gọi INSERT riêng từng dòng. Đặt tên column mapping rõ ràng, dùng parameter cho defaults/audit/lỗi và truyền CancellationToken xuống bulk/SQL/reader. Timeout đọc `Database:CommandTimeoutSeconds`.

Không tự tạo sequence hay index trên bảng nghiệp vụ khi khởi động. Nếu môi trường chưa có sequence, review script triển khai xếp ca hiện có `Sql/XepCa/XepCa_Deploy.sql` và kiểm tra sequence đã lớn hơn Id đang sử dụng. SQL dùng khóa nhân viên trước, rồi khóa lịch bằng UPDLOCK/HOLDLOCK; vẫn cần kiểm thử tải và index theo dữ liệu thực tế. Sequence có thể mất số khi rollback, không có cam kết Id liên tục.

Code chính:

- `Controllers/XepCa/XepCaMutations.cs`: mutation phanCongCaManual.
- `Dto/XepCa/PhanCongCaManualDto.cs`: input, kết quả và index đối chiếu FE.
- `Services/XepCa/XepCaManualAssignmentServices.cs`: kiểm tra input, transaction, lỗi và kiểm tra đủ kết quả trước commit.
- `Repositories/XepCa/XepCaManualAssignmentData.cs`: SqlBulkCopy, mapping và parameter mặc định.
- `Sql/XepCa/XepCa_ManualStage.sql`, `XepCa_ManualSave.sql`: staging và bulk upsert.
- `Constants/ManualAssignmentConstants.cs`: giới hạn, mặc định manual và mã lỗi.

Mã lỗi riêng: XEPCA_MANUAL_SCHEDULE_NOT_FOUND, XEPCA_MANUAL_AMBIGUOUS_ID, XEPCA_MANUAL_EMPLOYEE_MISMATCH, XEPCA_MANUAL_SCHEDULE_NOT_EDITABLE, XEPCA_MANUAL_INVALID_REFERENCE, XEPCA_MANUAL_TIME_OVERLAP, XEPCA_MANUAL_SAVE_FAILED. Lỗi dữ liệu/trùng ngày dùng mã xếp ca hiện có. Chi tiết lỗi SQL không được trả về client.

## Kiểm chứng

```powershell
# Service + GraphQL: validate, mixed batch, audit, rollback, cancellation, auth
 dotnet run --project Tests/ManualAssignmentChecks/ManualAssignmentChecks.csproj

# SQL thật trên LocalDB riêng, tự tạo và xóa instance phục vụ test
 powershell -NoProfile -ExecutionPolicy Bypass -File Tests/ManualAssignmentChecks/RunIsolatedSqlChecks.ps1
```

Bộ SQL bắt buộc nhận `HRMS_MANUAL_SQL_TEST_CONNECTION` và chỉ chấp nhận instance `(localdb)\CodexHrmsManual_...`, catalog tempdb; không đọc connection từ appsettings và từ chối instance đã có bảng nghiệp vụ trùng tên. Nó gọi repository và SqlBulkCopy thật, kiểm tra thêm, sửa, mixed batch, ngày mới, audit, loại nghỉ phép, lịch hủy/khóa, trùng giờ, ID phân vùng, rollback khi constraint lỗi và 1.500 dòng qua nhiều batch.

Đã kiểm chứng 48 kiểm tra service/GraphQL và 20 kiểm tra SQL trên LocalDB SQL Server 2019 bản 15.0.4382.1. Server đang cấu hình bản 15.0.2200.2 từng gặp lỗi engine 17310 khi chạy fixture nối tiếp, nên đã dừng kiểm thử trên server đó. Code SQL sau cùng chưa được xác nhận lại trên bản cũ; cần kiểm thử staging và đánh giá bản vá SQL Server trước triển khai vào môi trường đó.
