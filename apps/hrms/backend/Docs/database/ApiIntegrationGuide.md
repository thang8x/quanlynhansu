# Attendance reconciliation API integration

## Read-only schedule conflict preview

The GraphQL query `phanCongChongCheo(kyChamCongId: Long!)` is registered in `DoiSoatCongQueries`.

- Authorization: `POLICY_ADMIN` or `POLICY_HR_STAFF`. HOD department scoping is not implemented, so HOD access is intentionally not granted.
- Input: positive `KyChamCong.Id`.
- Output: `ActionResults<List<PhanCongChongCheoDto>>`, with rule code, employee/department, work date, two schedule IDs and intervals, overlap interval/duration, and `ISSUE`.
- The procedure excludes confirmed cancellation code `5` but does not infer approval semantics for other schedule status codes.
- Data access: `dbo.sp_DoiSoatCong_KiemTraPhanCong`.
- Cancellation: forwarded to the SQL reader through `IAdoNetExecute`.
- Side effects: none. This is a preview, not a run, not persisted, not versioned, and not a close-condition check.
- Idempotency: not applicable to a read-only query.

Before calling the query, deploy the SQL script manually to the intended DEV database after review. The application does not create the procedure automatically. In DEBUG, the existing `DbHelper` selects `DefaultConnection`; non-DEBUG selects `AzureConnection`. Do not launch non-DEBUG code against Azure for this task.

## API đọc kết quả đối soát

Các query dưới đây dùng GraphQL và envelope `{ isResults, message, data }`. Quyền đọc áp dụng cho Admin và HR Staff theo chính sách hiện tại của module. Bộ lọc mã bộ phận chỉ lọc kết quả, còn HOD cần chính sách phạm vi riêng.

- `danhSachQuyTacDoiSoat(kichHoat)` đọc danh mục thực tế, kể cả rule ngừng áp dụng nếu bỏ bộ lọc. Cờ chặn chốt và mức độ lấy từ SQL Server.
- `danhSachLanChayDoiSoat(input)` lọc theo kỳ công, bộ phận, phạm vi, trạng thái chạy và trạng thái chốt.
- `chiTietLanChayDoiSoat(doiSoatCongId)` trả thông tin lần chạy và số bất thường nhóm theo quy tắc, trạng thái. Mã hợp lệ nhưng không có bản ghi trả `DSC_RUN_NOT_FOUND`.
- `danhSachBatThuongChamCong(doiSoatCongId, input)` lọc theo nhân viên, bộ phận, ngày công, quy tắc, trạng thái và mức độ. `onlyBlocking: true` chọn bất thường có ít nhất một ngoại lệ được đánh dấu chặn chốt.
- `danhSachNgoaiLeDoiSoatCong(doiSoatCongId, input)` trả danh sách ngoại lệ theo khóa chi tiết bất thường.
- `lichSuDoiSoatCong(doiSoatCongId, input)` lấy audit theo `DoiSoatCongLichSu.MaKy = DoiSoatCong.Id`. Danh sách chỉ trả metadata audit và bỏ hai cột JSON dài trước/sau.

```graphql
query DoiSoatCong($runId: Long!) {
  danhSachQuyTacDoiSoat(kichHoat: true) {
    isResults message
    data { maQuyTac tenQuyTac mucDo chanChotCong kichHoat }
  }
  chiTietLanChayDoiSoat(doiSoatCongId: $runId) {
    isResults message
    data {
      lanChay { id kyChamCongId phamVi trangThai daChot dataVersion tongBatThuong }
      tongHop { maQuyTacId trangThai soLuong }
    }
  }
  danhSachBatThuongChamCong(
    doiSoatCongId: $runId
    input: { pageIndex: 1, pageSize: 20, tuNgay: "2026-11-01", denNgay: "2026-11-30", onlyBlocking: true }
  ) {
    isResults message
    data { totalRecords items { id maNhanVien ngayCong maQuyTacId trangThai rowVer } }
  }
}
```

- Trang bắt đầu từ 1, kích thước mặc định 20 và tối đa 200. SQL trả tổng số và trang trong một lượt gọi, với khóa phụ ổn định khi trùng ngày hoặc thời điểm. Tổng số và trang có thể thay đổi khi có ghi đồng thời.
- Ngày công lọc cả hai đầu mút bằng SQL `date`. Các timestamp legacy dùng `LocalDateTime` vì schema lưu `datetime2` và các nguồn ghi hiện tại dùng cả giờ SQL Server lẫn UTC. API giữ giá trị đã lưu. `rowVer` là Base64 của 8 byte SQL Server.
- Quy ước batch ghi cho phần triển khai sau này. Dùng `SqlBulkCopy` cho danh sách bản ghi từ ứng dụng, với ánh xạ cột tường minh, kích thước batch giới hạn và transaction chung cho ghi kết quả/audit. Dữ liệu đã nằm trong SQL Server xử lý set-based tại SQL Server. Sáu query này chỉ đọc.

## Tạo kỳ đối soát theo bộ phận

```graphql
mutation TaoKyDoiSoatCong($maBoPhan: String!, $thang: Int!, $nam: Int!) {
  taoKyDoiSoatCong(maBoPhan: $maBoPhan, thang: $thang, nam: $nam) {
    isResults message
    data { result msg }
  }
}
```

Admin và HR Staff có thể gọi mutation. Script `Sql/DoiSoatChotCong/spTaoKyDoiSoatCong.sql` khai báo output `@Result int` và `@Msg nvarchar(100)`. Khi lưu thành công, procedure trả `0` và `SAVE_DB_COMPLETE`. Trường hợp nghiệp vụ bị từ chối trả `-1` kèm mã lỗi, ví dụ `KY_CHAM_CONG_DA_KHOA`.

Procedure khóa dòng kỳ công trong lúc tìm và ghi header. Lần chạy đang mở chỉ được cập nhật khi thuộc đúng kỳ, bộ phận và phạm vi `DEPARTMENT`. Lần tạo mới dùng số tiếp theo trong phạm vi đó. Giá trị `DataVersion = 1` vẫn là giá trị khởi tạo của header theo procedure cũ.

## Kiểm tra công theo kỳ và xem kết quả

Xem [hợp đồng kiểm tra công và chốt công](KiemTraCong.md) để dùng schema hiện hành và query kiểm tra trước khi chốt.

Admin và HR Staff có thể chạy kiểm tra bằng `kiemTraCongTheoKy`. Mutation gọi `dbo.sp_KiemTraCong_TheoKy` và lấy `CreatedBy` từ người dùng đã xác thực. Có thể truyền `maTinhTrangNghiPhepDuyet`, `trangThaiKyBiChan` và `choPhepDuLieuCu`. Khi bỏ qua, các giá trị lần lượt là `"A"`, `null` và `false`. Procedure trả `result = 1` khi thành công và `result = 0` nếu kiểm tra thất bại.

```graphql
mutation KiemTraCongTheoKy($kyChamCongId: Long!) {
  kiemTraCongTheoKy(kyChamCongId: $kyChamCongId) {
    isResults message
    data { result msg }
  }
}
```

Query `ketQuaKiemTraCong` trả tổng hợp của kỳ và chi tiết phân trang. Kỳ chưa có kết quả trả `tongHop: null`, `totalRecords: 0` và `items: []`. Mã bộ phận lấy từ dòng kiểm tra đã lưu, tên bộ phận tra theo mã đó. Họ tên, ngày sinh và mã giới tính lấy từ hồ sơ nhân viên. Dòng chi tiết vẫn hiển thị khi hồ sơ hoặc tên bộ phận không còn tra được.

```graphql
query KetQuaKiemTraCong($kyChamCongId: Long!) {
  ketQuaKiemTraCong(kyChamCongId: $kyChamCongId, input: { pageIndex: 1, pageSize: 20 }) {
    isResults message
    data {
      tongHop {
        kiemTraKyCongId kyChamCongId ngayKiemTraGanNhat chayKiemTraLanThu
        tongSoNhanVien tongSoCongHanhChinh tongSoCongXoayCa tongCongDat tongCongKhongDat sanSangChotCong
      }
      chiTiet {
        pageIndex pageSize totalRecords totalPages
        items {
          kiemTraKyCongDetailId maNhanVien hoTen ngaySinh gioiTinh maBoPhan tenBoPhan
          ngayChamCong maCa congDat maLoi maCanhBao soPhutTre soPhutVeSom
        }
      }
    }
  }
}
```

## Điều kiện triển khai chạy, xử lý ngoại lệ và chốt

HRMS DEV đã có các cột chốt, bảng ngoại lệ và bảng lịch sử. Tuy nhiên, constraint lần chạy cho phép `RUNNING`, `PERIOD` trong khi SP chạy kiểm tra `RUNING`, `ALL`. SP đã dùng biến `@LockResource` trên DEV. Chín mã E1–E5/W1–W4 chưa có trong danh mục DEV tại thời điểm kiểm tra.

API chạy cần hợp đồng trạng thái và phạm vi thống nhất, cơ chế lấy `DataVersion` từ nguồn và quy tắc nghiệp vụ đã xác nhận. API xử lý ngoại lệ cần SP atomic cùng mapping quyết định được duyệt. API chốt cần kiểm tra phiên bản nguồn, phạm vi chồng lấn và thống nhất các trạng thái chi tiết trong constraint với SP chốt. Các mutation chạy, xử lý ngoại lệ và chốt chưa được đăng ký.
