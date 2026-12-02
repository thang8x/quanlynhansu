# API lịch xoay ca — Phase 1

Mutation `createLichXoayCa(input: LichXoayCaInput!)` tạo lịch loại `C` cho một bộ phận trong đúng một tuần. `tuNgay` là thứ Hai, `denNgay` là Chủ nhật **bao gồm ngày kết thúc**, cả hai là đầu ngày. Các API query lịch hiện tại vẫn dùng khoảng ngày có ngày kết thúc loại trừ; khi đọc lại tuần, truyền thứ Hai tuần kế tiếp làm `denNgay`.

```graphql
mutation {
  createLichXoayCa(input: {
    maBoPhan: "01"
    tuNgay: "2026-10-12T00:00:00Z"
    denNgay: "2026-10-18T00:00:00Z"
  }) {
    isResults
    message
    data {
      soPhanCong
      soCaLamViec
      soNgayDO000
      duDinhBien
      tatCaNhanVienDuSauNgay
      canhBao
      thieuDinhBien {
        ngayLamViec maCa soLuongToiThieu soLuongToiDa soLuongDaXep soLuongThieu
      }
      nhanVien {
        maNhanVien soNgayDaXep soNgayConThieu ngayNghi
      }
      phanCong {
        id ngayLamViec maNhanVien maNhanVienThaThe maNhanVienLamViec maCa
        thoiGianBatDau thoiGianKetThuc gioCongChuan heSoCa trangThai nguonPhanCong isLocked
      }
    }
  }
}
```

## Cách chọn dữ liệu

- Nhân viên đang hoạt động theo cấu hình `XepCa:ActiveEmployeeStatus` (hoặc cấu hình hiện tại của Hợp đồng), có đúng một công việc `IsActive=1` tại bộ phận. Nhân viên nghỉ việc trong tuần không được xếp từ ngày nghỉ việc trở đi.
- Ca `CaLamViec.IsActive=1`, `LoaiHinhLamViec='C'`, thuộc bộ phận hoặc dùng chung. Ca nghỉ không có giờ làm không được tính vào sáu ngày làm việc.
- `NhuCauDinhBien.MaPhongBan` đối chiếu `MaBoPhan`. `ThuTrongTuan`: Chủ nhật=0, thứ Hai=1, ..., thứ Bảy=6. Dòng có `NgayApDung` cụ thể ưu tiên hơn mẫu thứ tương ứng cho cùng mã ca. Không cộng ngầm các cấu hình trùng nhau.
- `CaCoDinhNhanVien.TrangThai=1`, ngày hiệu lực bao gồm cả `NgayKetThuc` nếu có. Tên bảng là `CaCoDinhNhanVien`; trường `NhanVienThayTheUuTienId` hiện có kiểu **char(6)** chứa trực tiếp mã nhân viên như đã xác nhận. Không dùng JOIN với Id nhân viên.
- Mỗi ca cố định cần có định biên trên ngày hiệu lực. Mức cần xếp ít nhất bằng số người có ca cố định đang hiệu lực để có chỗ cho người thế trong ngày nghỉ; luôn tôn trọng `SoLuongToiDa`. Khi số người cố định vượt tối đa, phần không xếp được được báo thiếu.

## Thuật toán

Bộ lập lịch thử tối đa bảy cách phân bổ ngày nghỉ. Sau mỗi phương án, thuật toán bù ngày làm bằng các đường hoán đổi ca: tăng số ngày của người chưa đủ sáu ngày, đồng thời chuyển ca cho người bị hoán đổi để họ không mất ngày làm. Không vượt định biên tối đa và không phá khoảng nghỉ tối thiểu. Bước tìm kiếm có giới hạn để tránh làm chậm API khi không có phương án khả thi. Trong từng ngày, ghép nhân viên với các ca bằng mạng chi phí tối thiểu, ưu tiên đạt định biên tối thiểu, người có ca cố định, người thế ưu tiên và cân bằng số ca. Nhân viên không có ca cố định được ưu tiên ca ít làm hơn trong tuần để luân phiên giữa các mã ca, trong giới hạn định biên và thời gian không trùng. Khi không dùng được người thế ưu tiên, chọn người đủ điều kiện có số ca đã xếp trong tuần thấp hơn; số ca 28 ngày trước dùng để hỗ trợ cân bằng. Người thế phải thuộc tập nhân viên của bộ phận, không nghỉ trong ngày đó, chưa đủ sáu ngày, không vướng ca cố định khác và không trùng thời gian.

Đây là thuật toán heuristic có giới hạn số lần thử, không phải chứng minh tối ưu toàn cục. Phần thiếu trong response phản ánh lịch chưa xếp được, không khẳng định mọi phương án khác đều bất khả thi.

Mỗi người làm tối đa một ca/ngày và tối đa sáu ngày/tuần; mục tiêu là đủ sáu ngày và một ngày nghỉ. Khi định biên tối đa không đủ chỗ hoặc không đủ người/ca phù hợp, API không ép người làm ngày thứ bảy hoặc vượt tối đa; trả `soNgayConThieu` và `thieuDinhBien`.

Timestamp được ghép từ phần ngày của `NgayLamViec` với `GioBatDau`/`GioKetThuc` trong `CaLamViec`, giữ giờ lịch trực tiếp cho SQL `datetime`. Ví dụ A2 ngày 19/10/2026 có `ThoiGianBatDau=2026-10-19 14:00:00` và `ThoiGianKetThuc=2026-10-19 22:00:00`. Phần giờ trong input tuần không được cộng thêm vào giờ ca. Cùng một hàm tính timestamp được dùng để tính trước một lần cho mỗi ngày/ca, rồi tái sử dụng trong xếp ban đầu và hoán đổi.

Khi giờ kết thúc nhỏ hơn giờ bắt đầu (22:00–06:00), ngày kết thúc là ngày kế tiếp. Ca có giờ kết thúc lớn hơn giờ bắt đầu luôn kết thúc cùng ngày, kể cả khi cờ `QuaNgay` bị nhập sai. Hai giờ bằng nhau chỉ được coi là ca 24 giờ khi `QuaNgay=true`; trường hợp khác không phải ca làm việc hợp lệ. Kiểm tra nghỉ tối thiểu **60 phút** giữa hai ca, gồm cả ca qua ngày và lịch giáp ranh tuần. Đủ đúng 60 phút được chấp nhận, 59 phút bị từ chối. Mỗi người tối đa một ca làm việc trên một `NgayLamViec`, vì vậy không xếp M6 rồi A2 trong cùng ngày. Dòng DO000 không phải ca làm việc và không tham gia kiểm tra khoảng nghỉ.

## Người thế ca và giá trị lưu

Theo quy ước mới, khi B thế A: dòng làm việc có `MaNhanVien=B`, `MaNhanVienThaThe=A` (tham chiếu người được thế). `MaNhanVienLamViec` trong response luôn bằng `MaNhanVien`. A có dòng `DO000` riêng vào ngày nghỉ. Một nhân viên chỉ có một dòng lịch/ngày; không tạo thêm dòng DO000 cho B khi B đã làm ca thế.

Ngày không được phân ca được lưu `DO000`, hai timestamp bằng đầu ngày làm việc và `GioCongChuan=0`. Các ngày nghỉ hoặc chưa xếp được đều có dòng này; chúng không được tính vào sáu ngày làm hoặc định biên. Nếu ngày đã có dòng lịch ở bộ phận khác, API giữ dòng đó và không chèn DO000 trùng người/ngày.

`SoPhanCong` là tổng dòng **bao gồm DO000**; `SoCaLamViec` là số ca thực sự tạo; `SoNgayDO000` là số dòng chưa phân ca được tạo. `NhanVien.SoNgayDaXep` đếm ngày làm thực tế, tính cả ca thế và lịch làm đã có trong cùng tuần ở bộ phận khác. `NgayNghi` không bao gồm những ngày người đó đã làm ở bộ phận khác.

Các cột được ghi rõ: ca làm việc `GioCongChuan=8.0`, DO000 `GioCongChuan=0`, `HeSoCa=1.0`, `TrangThai='A'`, `NguonPhanCong='A'`, `IsLocked=1`, `ToanCa=0`. `CreatedBy` lấy từ JWT, `CreatedAt` lấy từ SQL Server. Không thay đổi cấu trúc `CaLamViec`.

DTO đọc lịch hiện tại trả `nguonPhanCong` dạng **String** để hỗ trợ ký tự `A`, đồng thời trả người thế, giờ công, hệ số và trạng thái khóa. Bộ lọc trạng thái lịch chấp nhận `A`.

## Response và thao tác UI

Nếu kế hoạch hợp lệ nhưng thiếu nhân lực hoặc chưa đủ sáu ngày làm, `isResults=true`: lịch xếp được đã lưu trong một transaction; UI hiển thị cảnh báo, thiếu định biên và nhân viên chưa đủ sáu ngày. Nếu cấu hình sai hoặc lỗi ghi/commit, `isResults=false` và transaction rollback toàn bộ.

Nếu bộ phận đã có lịch không hủy trong tuần, trả `XEPCA_ROTATION_WEEK_HAS_SCHEDULES`; API không tự xóa, mở khóa hoặc ghi đè lịch. Bấm lại không tạo lịch trùng. Lịch ở bộ phận khác của cùng người được dùng để tránh trùng thời gian. Trạng thái hủy `5` của các API hiện tại được bỏ qua; các trạng thái mới khác cần được định nghĩa ở Phase 2.

Các lỗi cấu hình chính: `XEPCA_ROTATION_INVALID_WEEK`, `XEPCA_ROTATION_NO_EMPLOYEES`, `XEPCA_ROTATION_DUPLICATE_DEMAND`, `XEPCA_ROTATION_INVALID_FIXED_SHIFT`, `XEPCA_ROTATION_OVERLAPPING_FIXED_SHIFTS`, `XEPCA_ROTATION_FIXED_SHIFT_WITHOUT_DEMAND`, `XEPCA_ROTATION_INVALID_SHIFT_TIME`.

Phase 1 yêu cầu đăng nhập. Kiểm tra RoleId HOD và giới hạn quyền theo bộ phận để Phase 2 theo yêu cầu; chưa bổ sung luồng duyệt/hủy/mở khóa cho trạng thái `A`.
