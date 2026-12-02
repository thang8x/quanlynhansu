# Discovery module tăng ca HRMS

Khảo sát ngày 12/11/2026 trên workspace HrmsApi và SQL Server `localhost\SQLEXPRESS`, database `HRMS`. Chỉ truy vấn catalog, định nghĩa thủ tục và thống kê tổng hợp. DDL trong yêu cầu mới và catalog được dùng để đối chiếu các mô tả schema cũ trong đặc tả.

## Mapping cột đã xác minh

| Nguồn | Cột và kiểu | Sử dụng |
| --- | --- | --- |
| `NhanVienTangCa` | `Id bigint IDENTITY` PK, `NgayDangKyTangCa date NOT NULL`, `MaNhanVien char(6) NOT NULL`, `LoaiTangCa char(2) NOT NULL`, `CaLamViecChinh char(5) NOT NULL`, `PhanCongCaId bigint NOT NULL` | Một đơn cho một nhân viên, một phân công và một khoảng |
| `NhanVienTangCa` | `ChamCongNgayId bigint NULL`, `LyDoTangCa nvarchar(max) NULL`, `TuNgay/DenNgay datetime NULL` | Giữ tên tham chiếu. Hai mốc datetime đầy đủ. Catalog không có `GioBatDauTangCa` hoặc `GioKetThucTangCa` |
| `NhanVienTangCa` | `QuaDem/NgayLe bit NULL` default 0, `TyLeLuong decimal(10,2) NULL` default 0, `SoPhutThucTe/SoPhutDuyet int NULL` | Suy ra qua đêm từ khoảng. Giá trị mặc định 0 không xác lập chính sách lương. Draft ghi NULL cho dữ liệu thực tế, duyệt, tỷ lệ và cờ lễ chưa xác minh |
| `NhanVienTangCa` | `DaDuyet nvarchar(20) NOT NULL` default `DRAFT`, `NgayDuyet datetime NULL`, `TruongBoPhan char(6) NULL`, `RequestedByHod char(6) NULL`, `NguonDoiSoatId char(6) NULL`, `Version int NOT NULL` default 0 | Dùng `DRAFT` đã có trong default. `NguonDoiSoatId` không tương thích với khóa bigint của phiên đối soát. Chưa xác nhận ý nghĩa `TruongBoPhan` trong đơn và các trạng thái ngoài draft |
| `NhanVienTangCa` | `CreatedAt/UpdatedAt datetime NULL`, `CreatedBy/UpdatedBy nvarchar(20) NULL` | Audit identity từ token, giới hạn 20 ký tự |
| `PhanCongCa` | PK `(NgayLamViec,Id)`. `MaNhanVien`, `MaBoPhan`, `MaCa`, `TrangThai`, `MaLoaiNghiPhep`, `ThoiGianBatDau/KetThuc datetime`, `IsLocked bit` | Tra bằng ngày làm việc + ID, xác minh nhân viên và ca, kiểm tra khoảng ca bằng thời gian tuyệt đối |
| `BangChamCongNgay` | PK `Id`. Unique `(KyChamCongId,MaNhanVien,NgayChamCong)`. `MaBoPhan`, `BangCaId`, `MaCa`, `ThoiGianBatDauCa/KetThucCa`, `GioVaoThucTe/GioRaThucTe`, `SoLuotQuet` | Tìm đúng kỳ và ngày, kiểm tra nguồn ca. Giờ đầu/cuối chỉ là tổng hợp |
| `BangChamCongNgay` | `SoPhutCongChuan`, `SoPhutNghiGiuaCa`, `SoPhutLamViecThucTe`, `SoPhutCongHopLe`, `SoPhutTangCa`, `SoPhutTangCaDuyet`, `SoPhutQuaDem`, `QuaDem`, `TrangThaiChamCong`, `IsLocked`, `KiemTraLanThu`, `NgayKiemTraLanCuoi datetime2(3)`, `CalculatedAt`, `UpdatedAt` | Dữ liệu đầu vào và tín hiệu khóa/thay đổi. Chưa có rowversion cho bản ghi ngày |
| `KyChamCong` | `Id`, `MaKy`, `TuNgay/DenNgay date`, `TrangThai char(1)`, `NgayChot/NguoiChot`, `NgayKhoa/NguoiKhoa` | Catalog cho phép `O/R/C/L`. Tính công ghi ở `O/R`. Giai đoạn draft chỉ áp dụng `O` cho đến khi xác nhận quy trình mở lại và payroll |
| `DoiSoatCong` | `Id bigint`, `KyChamCongId`, `MaBoPhan`, `PhamVi`, `TrangThai`, `DataVersion bigint`, `DaChot`, `KetThucLuc` | CHECK cho phép RUNNING/COMPLETED/FAILED/CANCELLED. Tạo header DEPARTMENT ở RUNNING và version 1. Chưa xác minh writer hoàn tất phiên và duy trì DataVersion |
| `DoiSoatCongChiTiet` | `DoiSoatCongId bigint`, `MaNhanVien`, `NgayCong`, `PhanCongCaId`, `MaQuyTacId`, `TrangThai`, `IssueKey`, `RowVer` | Bất thường theo phiên, không có cặp mốc của đoạn tăng ca đủ điều kiện |
| `KiemTraCong` / `KiemTraCongChiTiet` | `KiemTraKyCongId`, `KyChamCongId`, `SanSangChotCong`, `BangChamCongNgayId`, `NgayChamCong`, `BoSungTangCa`, `TangCaRefId`, `NgayKiemTra` | Nguồn kiểm tra công cũ, không đủ để kết luận OT hợp lệ |
| Tổ chức và nguồn quét | `NhanVien.MaNhanVien/TrangThaiNhanVien/NgayTuyenDung/NgayNghiViec`, `BoPhan.MaBoPhan/TruongBoPhan`, `NhanVienCongViec.MaNhanVien/MaBoPhan/NgayBoNhiem/NgayKetThuc`, `DuLieuChamCongGoc.MaNhanVien/ThoiGianQuet/LoaiSuKien`, `NgayLe.TuNgay/DenNgay/LoaiNgayLe/TrangThai` | Xác minh danh tính và phạm vi. Có điểm quét gốc và lịch lễ, chưa có policy ghép thành đoạn đủ điều kiện và mức lương OT |
| Chốt công và lương | `LichSuChotCong.KyChamCongId/HanhDong/PhienBanChot`, `LichSuKyChamCong.TrangThaiCu/TrangThaiMoi`, `PhieuLuong.MaNV/ThangNam`, `DieuChinhLuong` | Có bảng lịch sử chốt/mở và phiếu lương. Chưa xác minh khóa liên kết OT, trạng thái chuyển lương hoặc bút toán điều chỉnh OT |

Catalog không thấy FK, CHECK, trigger hay chỉ mục nghiệp vụ ngoài PK cho `NhanVienTangCa`. Tại thời điểm khảo sát bảng có 0 dòng, vì vậy hai số đếm orphan đều bằng 0 nhưng không đại diện dữ liệu môi trường khác. `BangChamCongNgay` có 3.000 dòng `CAN_KIEM_TRA` chưa khóa, 1.436 dòng có `BangCaId` đều khớp ngày, nhân viên và mã ca trong `PhanCongCa`. `KyChamCong` có một kỳ `O`, `DoiSoatCong` trống, `KiemTraCong` có một header, chưa có phút OT duyệt dương trong bảng công ngày.

## Luồng hiện tại và thành phần dùng lại

- GraphQL `/graphql` dùng root extensions và `ActionResults<T>`. Module công ngày có detail theo ID và danh sách theo kỳ + nhân viên + ngày + bộ phận. `BangChamCongNgay_Update.sql` khóa kỳ và từ chối dòng đã khóa. Không thấy GraphQL/REST, DTO hoặc repository chuyên trách OT trong workspace.
- `sp_TinhChamCongHangLoat` và `sp_TinhChamCongNgayTheoNhanVien` ghép phân công với dữ liệu quét, ghi kết quả vào công ngày. Thủ tục hàng loạt lấy `pc.Id AS BangCaId` khi chỉ có một ca, để NULL khi không có ca duy nhất. Hai thủ tục có cách tính OT tổng hợp khác nhau và bảo toàn phút đã duyệt khi tính lại. `usp_ChamCongThang` tổng hợp phút duyệt từ công ngày. Chưa tìm thấy thủ tục lấy đơn OT đã duyệt để tái tổng hợp công ngày. API sửa công ngày hiện có thể sửa trực tiếp phút OT duyệt.
- `spTaoKyDoiSoatCong` tạo hoặc tiếp tục header RUNNING. `spDoiSoatCongChuanBiDuLieu` cung cấp tập nguồn đối soát. `sp_KiemTraCong_TheoKy` ghi kiểm tra cũ và cập nhật `SanSangChotCong`. GraphQL đọc phiên, bất thường, ngoại lệ và lịch sử. Preview xung đột ca C03/C05 có trong repo và chưa thấy trong catalog. Chưa thấy E01–E04 chạy và xuất đoạn OT hợp lệ.
- `ChotCong/KhoaCong` dùng `KyChamCongServices` với khóa hàng và chuyển trạng thái legacy. Các API này không phải luồng snapshot/approval nguyên tử theo phiên đối soát. Không thay đổi chúng trong module OT.
- Tái sử dụng `CurrentUserExtensions`, JWT claim `MaNhanVien`, role Admin/HR/HOD/Staff, `IDbHelper`, `IUnitOfWorks`, `ServiceTransactions`, `ServiceResults`, phân trang và LocalDate/LocalDateTime. Với HOD, xác minh `BoPhan.TruongBoPhan` hiện tại bằng bộ phận của phân công. Luồng refresh token hiện không truyền `MaBoPhan` khi phát token, nên quyền dựa trên dữ liệu tổ chức và claim định danh nhân viên.
- Đối chiếu kiểm thử `Tests/TinhChamCongChecks`, `Tests/XepCaChecks` (kỳ, đối soát, xếp ca, duyệt phép), `Tests/CommonChecks` (transaction và notification). Audit đối soát/chốt kỳ có ngữ nghĩa riêng. Hạ tầng notification/outbox hiện có, nhưng chưa có mẫu thông báo OT được xác nhận.

## Kế hoạch sửa tối thiểu

1. Thêm API GraphQL riêng cho đọc đơn và tạo nháp `00/02`. Dùng ngày làm việc và kỳ tường minh, khóa kỳ và xác minh phân công, xác thực sở hữu hoặc phạm vi HOD, chặn giao khoảng ca và các đơn hiện có cho đến khi xác nhận các trạng thái loại trừ. Gắn công ngày khi khớp nguồn chính xác. Khi thiếu nguồn khớp, lưu NULL với schema đã xác minh. Lưu thời gian địa phương của HRMS với độ chính xác đến giây và giới hạn lý do 2.000 ký tự. Audit mới dùng UTC.
2. Thêm bảng audit OT độc lập qua script DDL tùy chọn, đồng thời lưu khóa retry và dấu vân tay payload. Ghi draft và audit trong cùng transaction. Có script rollback chỉ cho phép bỏ bảng audit khi trống. Không áp dụng script lên database thật trong lần triển khai này.
3. Thêm tra cứu nguồn `01` theo ID hoặc kỳ + nhân viên + ngày. Kiểm tra quyền, khóa và nguồn. Dữ liệu chẩn đoán có `maKetQua` khi chưa có đối soát hoàn tất đúng phạm vi hoặc chưa có nguồn xác nhận các đoạn OT đủ điều kiện. Chưa mở mutation `01`, trình, duyệt, từ chối hoặc hủy.
4. Kiểm thử SQL/GraphQL trên fixture tách biệt cho `00`, `02`, fail-closed `01`, quyền, trùng, retry, rollback audit và khóa. Build và chạy các kiểm tra hiện có. Chỉ ghi dữ liệu fixture.

## Điểm cần xác nhận

- Quy tắc ghép quét thành các đoạn OT, trừ nghỉ/phép, hạn mức, tỷ lệ và trường hợp nghỉ/lễ. Không lấy hiệu giữa hai tổng phút làm đoạn hợp lệ.
- Writer hoàn tất đối soát và version nguồn hiện hành. Cần liên kết bigint cho nguồn `01` qua thiết kế tương thích vì `NguonDoiSoatId char(6)` có thể cắt ID.
- Ai duyệt từng loại, HOD có được duyệt đơn tự tạo, nhân viên có cần xác nhận `02`, quy tắc sửa/hủy, thời hạn đăng ký và audit chuyển trạng thái.
- Dấu hiệu đã chuyển lương, xử lý kỳ mở lại và luồng điều chỉnh kỳ đã chốt. Chưa có cơ sở sửa chính sách hoặc cộng phút vào công ngày.
- Sự thay đổi lịch sử tổ chức, lịch ca và các writer ngoài repo cần rà soát trước khi áp ràng buộc toàn database hoặc cấp quyền ủy quyền.

## Hợp đồng GraphQL của giai đoạn draft

- `danhSachTangCa(input, pageIndex, pageSize)` lọc theo mã nhân viên, bộ phận, loại, trạng thái và khoảng **ngày đăng ký**. Kết quả trả `items` và `hasNextPage`. `chiTietTangCa(id)` áp dụng cùng phạm vi truy cập.
- `taoNhapTangCaThongThuong(input)` dành cho nhân viên tự đăng ký. `taoNhapTangCaTheoYeuCau(input)` dành cho HOD đã xác minh. Cả hai cần `kyChamCongId`, `phanCongCaId`, `ngayLamViec`, hai mốc local datetime và `requestKey` UUID. `maNhanVien` bắt buộc cho HOD. Gửi lại cùng khóa và nội dung trả đơn cũ. Đổi nội dung với cùng khóa trả `OVERTIME_REQUEST_KEY_CONFLICT`.
- `nguonBoSungTangCa(input)` nhận `chamCongNgayId` hoặc bộ ba `kyChamCongId + maNhanVien + ngayChamCong`. Trường `maKetQua` của kết quả tra cứu biểu thị lý do chưa có ứng viên. Các mã gồm `PERIOD_LOCKED`, `SHIFT_MISMATCH`, `RECONCILIATION_NOT_COMPLETED`, `ATTENDANCE_INCOMPLETE` và `OVERTIME_ELIGIBILITY_UNAVAILABLE`. Không tìm thấy hoặc ngoài phạm vi trả `ATTENDANCE_NOT_FOUND` trong envelope.
- Đọc danh sách/chi tiết và lưu nháp cần bảng audit trong script `Sql/Overtime/Migrations/001_OvertimeAudit.sql`. Có thể chạy `Tests/OvertimeChecks` với `--sql` trên SQL Server local để kiểm tra script và giao dịch trong database fixture riêng.

## Kết quả kiểm thử

- Build backend và dự án kiểm thử đạt, 0 lỗi biên dịch.
- Fixture GraphQL/SQL đạt 34 kiểm tra, gồm đơn `00`, `02`, các trường hợp chặn `01`, phạm vi HOD, trùng đồng thời, retry, rollback khi ghi audit lỗi, kiểm tra schema cũ và rollback DDL bảo vệ lịch sử.
- Hồi quy đạt 58 kiểm tra tính công, 67 kiểm tra kỳ chấm công và 40 kiểm tra đối soát. DDL và các thao tác ghi kiểm thử chỉ chạy trong database fixture.
