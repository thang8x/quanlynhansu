# Danh sách tuyển dụng

Query yêu cầu đăng nhập, trả dữ liệu từ `dbo.TiepNhanNhanSu`.
`keyword` không bắt buộc; bỏ trống để lấy toàn bộ danh sách.
Tìm theo mã nhân viên, họ tên, điện thoại, email, tên bộ phận hoặc chức vụ.
Sắp xếp ngày tiếp nhận hồ sơ giảm dần, sau đó Id giảm dần.

```graphql
query DanhSachTuyenDung($keyword: String) {
  danhSachTuyenDung(keyword: $keyword) {
    isResults
    message
    data {
      id
      maNhanVien
      ngayTiepNhanHoSo
      ho
      tenDem
      ten
      hoTen
      gioiTinh
      ngaySinh
      soDienThoai
      email
      tongThuNhapThoaThuan
      luongCoBan
      luongThuViec
      tiepNhan
      maBoPhanDuKien
      tenBoPhan
      maChucVuDuKien
      tenChucVu
      ngayBatDauLamViec
      trangThai
      ghiChu
      hodApprovedDate
      hodApprovedBy
      hrApprovedDate
      hrApprovedBy
      ownerSignedDate
    }
  }
}
```

`tenBoPhan` lấy qua `LEFT JOIN BoPhan.MaBoPhan = TiepNhanNhanSu.MaBoPhanDuKien`.
`tenChucVu` lấy qua `LEFT JOIN ChucVu.MaChucVu = TiepNhanNhanSu.MaChucVuDuKien`.
Hai tên có thể null khi chưa có danh mục tương ứng; hồ sơ vẫn được trả về.
`trangThai` giữ mã chuỗi trong cơ sở dữ liệu: 1 tuyển dụng, 2 tiếp nhận,
3 không tuyển, 4 không nhận việc, 5 đã nhận việc.

`NgayTiepNhanHoSo` và `NgayTiepNhan` là hai ngày riêng, được đọc/ghi độc lập. `NgaySinh` nullable theo SQL. Input thêm/sửa hỗ trợ `NgayTiepNhanHoSo`, `NgayTiepNhan`, `NgaySinh`, `GhiChu` và các trường CCCD/ngày cấp/nơi cấp. Thông tin audit được server tự ghi và trả về chỉ đọc.

## Chi tiết hồ sơ tuyển dụng

Lấy một hồ sơ theo Id ở mọi trạng thái, yêu cầu đăng nhập. Các trường trả về và phép join giống danh sách.

```graphql
query ThongTinTuyenDung($id: Long!) {
  thongTinTuyenDung(id: $id) {
    isResults
    message
    data {
      id
      maNhanVien
      ngayTiepNhanHoSo
      ho
      tenDem
      ten
      hoTen
      gioiTinh
      ngaySinh
      soDienThoai
      email
      tongThuNhapThoaThuan
      luongCoBan
      luongThuViec
      tiepNhan
      maBoPhanDuKien
      tenBoPhan
      maChucVuDuKien
      tenChucVu
      ngayBatDauLamViec
      trangThai
      ghiChu
      hodApprovedDate
      hodApprovedBy
      hrApprovedDate
      hrApprovedBy
      ownerSignedDate
    }
  }
}
```

Biến ví dụ: { "id": 123 }.
Id <= 0 trả TUYENDUNG_INVALID_INPUT; hồ sơ không tồn tại trả TUYENDUNG_NOT_FOUND.
Khi lỗi, isResults = false và data = null.


## Reception employee codes and onboarding queries

`confirmNhanViec` reserves a six-digit employee code against both `NhanVien` and `TiepNhanNhanSu`, then saves it with status 5 in the same transaction. Response `data` remains the reception Id. Exhaustion returns `NHAN_VIEN_CODE_EXHAUSTED`; confirming a record outside status 2 returns `TUYENDUNG_NOT_READY` without changing its code. Database status remains 5 after employee creation, respecting CHECK_TrangThai (1–5). The read-only DaTaoHoSoNhanVien flag is derived from existence in NhanVien. Writing enum DaTaoHoSoNhanVien is rejected; employee source queries exclude records already linked to an employee.

Authenticated queries:
- `danhSachNhanSuNhanViec(keyword: String)`: status-5 reception records eligible for employee profile creation; records with an existing employee are excluded. Supports the same search as recruitment.
- `thongTinNhanSuNhanViec(id: Long!)`: full status-5 reception detail. Invalid Id returns `TUYENDUNG_INVALID_INPUT`; absent/not-ready record returns `TUYENDUNG_NOT_READY`.

Both expose all `TuyenDungDto` fields, including reserved code, personal data, salary, department, position, start date and approvals. Clients select the fields needed for the employee profile form.

```graphql
query {
  danhSachNhanSuNhanViec {
    isResults
    message
    data { id maNhanVien hoTen ngaySinh gioiTinh soDienThoai email
      maBoPhanDuKien tenBoPhan maChucVuDuKien tenChucVu
      ngayBatDauLamViec luongCoBan luongThuViec tongThuNhapThoaThuan trangThai }
  }
  thongTinNhanSuNhanViec(id: 123) {
    isResults
    message
    data { id maNhanVien ho tenDem ten ngaySinh ngayBatDauLamViec }
  }
}
```

Confirmation checks the start date against NgayTiepNhan, falling back to NgayTiepNhanHoSo. The employee-source query returns the actual NgayTiepNhan.

Validation still required on SQL Server: concurrent confirmations must reserve distinct codes, existing employee/reception codes must be skipped, failed confirmations must roll back, and probation creation must preserve the reserved code.

## Tạo hồ sơ nhân viên từ tuyển dụng đã nhận việc

Mutation `taoNhanVienTuTuyenDung` dùng chung `SaveAsync` với `NhanVienServices.CreateAsync`. Không gọi một service tự commit bên trong transaction khác.

```graphql
mutation TaoNhanVienTuTuyenDung($input: NhanVienTuTuyenDungInput!) {
  taoNhanVienTuTuyenDung(input: $input) {
    isResults
    message
    data { maNhanVien }
  }
}
```

Variables gồm `tuyenDungId` (ID thực, lớn hơn 0), `maNhanVienQuanLy` (6 chữ số hoặc null), và `thongTinNhanVien` (input hiện có của `themNhanVien`). Frontend có thể dùng form hồ sơ nhân viên hiện tại; các trường bắt buộc của GraphQL vẫn phải được gửi.

Server đọc và khóa hồ sơ `TiepNhanNhanSu` trong transaction, yêu cầu trạng thái `5`, dùng mã nhân viên đã cấp và từ chối nếu mã đã tồn tại trong `NhanVien`. Server lấy lại họ tên, giới tính, ngày sinh, email, điện thoại từ hồ sơ tuyển dụng, ghi đè các giá trị tương ứng của form. Ngày tuyển dụng lấy `NgayBatDauLamViec`, nếu chưa có thì dùng ngày trong form. CCCD/ngày cấp/nơi cấp lấy từ nguồn tuyển dụng khi có; nếu thiếu thì dùng form. Ngày sinh thiếu trong nguồn cũng được bổ sung từ form. Dân tộc, tôn giáo, nơi sinh, địa chỉ và trình độ phải do người dùng hoàn thiện, qua validation hiện tại. Sau khi tạo nhân viên, database giữ trạng thái `5`; frontend biểu diễn bước đã tạo hồ sơ bằng `DaTaoHoSoNhanVien`. Không ghi `6` vào database.

`MaBoPhan`, `MaChucVu` lấy từ `MaBoPhanDuKien`, `MaChucVuDuKien`, lưu tại `NhanVienCongViec`. `NgayBoNhiem` bằng ngày tuyển dụng đã xác định; `NgayKetThuc` null; `IsActive` true; `CreatedBy` lấy từ JWT; `CreatedAt` lấy giờ SQL Server. Quản lý có thể null; nếu có phải tồn tại và khác nhân viên được tạo.

Toàn bộ đọc nguồn, kiểm tra trùng, validation danh mục, insert nhân viên và insert công việc dùng cùng connection/transaction. Chỉ commit sau khi cả hai insert thành công; lỗi hoặc validation thất bại rollback toàn bộ. Giữ nguyên trạng thái tuyển dụng `5` và mã đã cấp, không tạo hợp đồng trong mutation này.

Query `tuyenDungForNhanVien(id: ...)` nhận ID bắt buộc; không truyền `null`.

Kiểm tra offline: `Tests/NhanVienRecruitmentChecks` kiểm tra chung transaction, mapping nguồn, commit, rollback khi lỗi công việc, trạng thái sai, tạo trùng và GraphQL schema. Cần kiểm thử SQL Server thật để xác nhận schema và hành vi khóa đồng thời.

## Cập nhật phase 1 — 28/11/2026

- Form thêm/sửa tách ngày tiếp nhận hồ sơ và ngày tiếp nhận, thêm ngày sinh và ghi chú; sửa đầy đủ CCCD/ngày cấp/nơi cấp. Chỉ cho phép sửa hồ sơ trạng thái 1 hoặc 2.
- Năm trường HodApprovedDate/HodApprovedBy/HrApprovedDate/HrApprovedBy/OwnerSignedDate giữ trong DTO đọc, không có control hay payload ghi; dành cho phase 2. TrangThai và TiepNhan đi qua workflow, MaNhanVien cấp lúc xác nhận nhận việc, audit do server quản lý.
- Validation giới hạn độ dài theo SQL, thu nhập numeric(18,2) không âm, ngày sinh/ngày cấp và thứ tự ngày tiếp nhận; chức vụ phải thuộc bộ phận được chọn.
- Xác nhận nhận việc chỉ cấp mã và lưu trạng thái 5. Frontend mở `/employees/new?tuyenDungId=...`, nạp lại nguồn và cho nhập các thông tin nhân viên còn thiếu. Nếu người dùng thoát, có thể tiếp tục bằng nút Tạo hồ sơ nhân viên ở cửa sổ hồ sơ.
- Timeline dùng trạng thái hiện tại và các ngày có sẵn, hiển thị nhánh không tuyển/không nhận việc riêng. Bảng chưa có lịch sử sự kiện nên timeline không tự suy đoán ngày chuyển trạng thái hoặc ngày tạo nhân viên.
- Kiểm tra offline: `dotnet run --project Tests/TuyenDungChecks`; `dotnet run --project Tests/NhanVienRecruitmentChecks`. Xuất SDL bằng cách truyền đường dẫn output làm đối số cho TuyenDungChecks. Chưa thay đổi dữ liệu hay schema SQL Server thực tế.
