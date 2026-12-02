# Đổi ca trực tiếp — phase 1

DoiCa là thao tác hoán đổi ngay hai phân công hiện hữu, YeuCauDoiCa là lịch sử.
Theo xác nhận trong phiên làm việc: chỉ yêu cầu đăng nhập, chưa phân quyền/phạm vi HOD;
không kiểm tra thời gian nghỉ tối thiểu giữa ca, kể cả ca đêm.

```graphql
mutation {
  doiCa(idCaYeuCauDoi: 101, idCaDuocDoi: 202, lyDoDoiCa: "Điều chỉnh lịch") {
    isResults
    message
    data {
      id ngayLamViecCu ngayLamViec maCaCu maCaMoi
      maNhanVienYeuCau maNhanVienDoi nguoiDuyet ngayDuyet trangThai
      truocDoi { id maNhanVien ngayLamViec maCa thoiGianBatDau thoiGianKetThuc updatedAt }
      sauDoi { id maNhanVien ngayLamViec maCa thoiGianBatDau thoiGianKetThuc }
    }
  }
}
```

Có thể gửi expectedUpdatedAtA/expectedUpdatedAtB (DateTime) để từ chối dữ liệu cũ.
Nếu không gửi, API vẫn khóa và đọc lại lịch trong transaction. UpdatedAt độ chính xác
hạn chế và NULL không thể được biểu diễn như một giá trị kỳ vọng bằng các tham số này;
không coi đây là rowversion.

| Trường hợp | Kết quả |
| --- | --- |
| Cùng ngày, cùng ca | SWAP_SAME_DATE_SAME_SHIFT |
| Cùng ngày khác ca; khác ngày cùng hoặc khác ca | Cho phép nếu các kiểm tra còn lại đạt |
| Cùng ID / cùng nhân viên | SWAP_SAME_ASSIGNMENT / SWAP_SAME_EMPLOYEE |
| Ca hủy (5) | SWAP_CANCELLED_SHIFT |
| ToanCa=false hoặc NULL | SWAP_HALF_SHIFT |
| Ca nghỉ hoặc nghỉ phép tại ngày/giờ nhận mới | SWAP_LEAVE_CONFLICT |
| Có nhân viên thay thế | SWAP_REPLACEMENT_UNSUPPORTED |
| Trùng ngày theo unique index hiện tại hoặc chồng thời gian | SWAP_SHIFT_OVERLAP |
| Dưới 6 ngày công/tuần sau đổi | SWAP_MIN_WORK_DAYS |
| Định biên dưới min hoặc trên max | SWAP_STAFFING_VIOLATION |
| Thiếu/trùng/sai cấu hình định biên hoặc thiếu bộ phận | SWAP_CONFIGURATION_REQUIRED |
| ID không xác định duy nhất một dòng | SWAP_NOT_FOUND |
| Phiên bản UpdatedAt không khớp | SWAP_CONCURRENT_MODIFICATION |
| Ca không hoạt động, không tính công hoặc sai bộ phận ca | SWAP_INVALID_SCHEDULE |
| Update không được đúng một dòng / thiếu kết quả insert | SWAP_UPDATE_FAILED |

Logic nằm trong XepCaSwapServices.cs và XepCaSwapValidation.cs, dùng if/foreach,
không dùng Require hoặc LINQ để quyết định nghiệp vụ. Repository chỉ đọc/ghi bằng
SELECT, UPDATE, INSERT tham số hóa; không DECLARE/IF/CASE, không bảng staging.
Sinh ID bằng SELECT NEXT VALUE FOR sequence đã được xác nhận, thời gian audit
lấy bằng SELECT SYSDATETIME(). Không thêm migration, index hay sửa partition.

Khóa hai ID bằng hai SELECT theo thứ tự tăng dần. SELECT dùng UPDLOCK/HOLDLOCK
để giữ khóa dòng và khoảng khóa tới commit; đọc cả lịch nhân viên, nghỉ phép,
định biên và lịch của bộ phận trong transaction. Tất cả lỗi rollback.
Không retry tự động. Các writer khác cần tôn trọng cơ chế khóa SQL Server;
các thao tác cạnh tranh có thể bị deadlock và phải tải lại/thử lại từ client.

Giữ Id, MaNhanVien, MaBoPhan, MaChucVu, IsLocked, TrangThai, CreatedAt/CreatedBy.
Đổi ngày, ca, khung giờ, giờ công, hệ số, ToanCa và ghi chú thuộc suất ca.
Không chuyển metadata nghỉ phép/nhân viên thay thế. NguonPhanCong=S.
Không dùng IsLocked trong điều kiện đổi hoặc WHERE update.

Tuần tính thứ Hai đến hết Chủ Nhật. Một ngày công được đếm một lần, theo
NgayLamViec của ca qua đêm. Chỉ đếm trạng thái 2 (phân công), 3 (xác nhận),
4 (khóa) theo định nghĩa hiện có; ca hoạt động, giờ công > 0, khung giờ hợp lệ,
không nghỉ phép/OFF. Nháp không tính. Kiểm tra cả hai nhân viên ở cả hai tuần.
Chưa có nguồn chốt lịch tuần: kiểm tra cứng >=6, tuần xếp chưa đủ sẽ bị từ chối.

Nghỉ phép: hiện chưa xác nhận mã hủy của TinhTrang nên xem tất cả đơn đã ghi;
kiểm tra ngày nhận mới và chồng thời gian thực tế để bao phủ ca qua đêm.
Định biên dùng quy ước xoay ca hiện tại: NgayApDung đúng ngày được ưu tiên,
sau đó bản NgayApDung=NULL theo ThuTrongTuan (Chủ Nhật=1, thứ Hai=2).
Không hiểu NgayApDung là ngày bắt đầu hiệu lực kéo dài. Thiếu/trùng cấu hình bị từ chối.
Đếm nhân viên distinct theo ngày/bộ phận/ca trên lịch sau đổi.

Lịch sử: NgayLamViecCu=ngày A trước đổi; NgayLamViec=ngày A sau đổi;
MaCaCu/MaCaMoi tương ứng. TrangThai=2 (hoàn tất), NguoiDuyet lấy MaNhanVien
của người thao tác từ JWT, NgayDuyet là thời điểm thao tác, CreatedBy là account.
JWT thiếu mã nhân viên người thao tác sẽ bị từ chối để không ghi audit thiếu.
TruocDoi/SauDoi chỉ trả trong kết quả lần thực hiện, không lưu thêm cột/bảng.
Bảng legacy không đủ snapshot để phục dựng toàn bộ lịch; tra cứu lịch sử
không có TruocDoi/SauDoi. Chưa tạo quy trình yêu cầu/duyệt hoặc migration audit.

Kiểm thử:

```powershell
dotnet run --project Tests/XepCaChecks
# SQL integration chỉ dùng fixture tạm và sequence trong tempdb
dotnet run --project Tests/XepCaChecks -- --sql-integration
```

Các resolver legacy tạo yêu cầu/duyệt/từ chối/hủy yêu cầu đổi ca được ẩn khỏi
GraphQL bằng GraphQLIgnore. DoiCa là đường ghi lịch sử đổi ca trực tiếp.
Integration tests cạnh tranh sử dụng fixture toàn cục có tên ngẫu nhiên trong
tempdb để hai connection cùng nhìn thấy dữ liệu; fixture được xóa sau kiểm thử.

Kiểm thử qua tháng xác nhận UPDATE ngày và các luật tuần trên bảng fixture;
chưa kiểm thử di chuyển row trên partition scheme thật của database production.
Không có nguồn WeekScheduleFinalized được xác nhận và không tạo cột chốt tuần.
