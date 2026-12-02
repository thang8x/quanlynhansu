# NhanVien module

Implementation follows `.Ai_Rules/NhanVien_Backend_API_Spec.md` and the existing Account module.
Actual folders are `Sql`, `Controllers`, `Dto`, `Repositories`, and `Services`.

## Deployment assumptions

- The three relationship tables are present in the local DEV schema. Their `NhanVien` columns are nullable and the catalog currently has no declared foreign keys, so APIs validate the parent employee and keep writes/deletes in the employee transaction.
- Before deployment, review and run `Sql/NhanVien/NhanVien_Constraints.sql`. It refuses existing duplicate active jobs and creates a unique filtered index. No effective-date/id column was specified, so the module does not invent a latest-job ordering.
- `NhanVien.MaNhanVien`, `MasterCode.MaKey`, `BoPhan.MaBoPhan`, and `ChucVu.MaChucVu` must be unique keys. If MasterCode uses grouped keys, adapt its joins and validation to that schema first.
- CCCD uniqueness was not established by existing source; no new uniqueness rule is imposed. Existing database constraint failures are logged and returned as INTERNAL_ERROR.
- Hard delete removes the three employee child collections in the same transaction, then deletes the employee. Existing `NhanVienCongViec` references still block deletion.
- No pagination convention exists in the project, so the list follows the specified unpaginated behavior.
- Update replaces all editable fields; send all required fields, as with create.
- Audit uses the authenticated JWT subject (UserName, max 20 characters).
- Date inputs use the existing DateTime GraphQL scalar, e.g. `1995-01-01T00:00:00Z`.
- Employee relationship, education, and work-experience arrays can be included in `themNhanVien` and `suaNhanVien`. On create, provided rows are inserted in the employee transaction. On update, an omitted (`null`) array leaves that table unchanged; a supplied array replaces that employee's rows, and an empty array clears them. Employee deletion removes all three child collections in the same transaction.
- Child collections are inserted with `SqlBulkCopy` in the same SQL transaction as the parent. User-created/audit values come from the authenticated user. Relationship `Tuoi` is calculated by SQL. Education and experience IDs are assigned under a table lock because those existing columns are not identity columns.
- Query the collections independently with `danhSachNhanVienQuanHe`, `danhSachNhanVienQuaTrinhDaoTao`, and `danhSachNhanVienKinhNghiem`.

## GraphQL

Employee GraphQL operations require authorization and return the existing
`ActionResults<T>` shape: `isResults`, `message`, `data`. Failed reference payloads allow null data.

```graphql
query {
  danhSachNhanVien(keyword: "Nguyen") {
    isResults
    message
    data { maNhanVien hoTen tenDanToc tenBoPhan tenChucVu }
  }
  thongTinNhanVien(maNhanVien: "000001") {
    isResults
    message
    data { maNhanVien ho tenDem ten ngaySinh createdBy updatedBy }
  }
  danhSachNhanVienQuanHe(maNhanVien: "000001") {
    isResults
    message
    data { id loaiQuanHe hoTen sinhNam tuoi nguoiPhuThuoc daMat }
  }
  danhSachNhanVienQuaTrinhDaoTao(maNhanVien: "000001") {
    isResults
    message
    data { id mucDaoTao truongDaoTao noiDungDaoTao chungChi thangNamHoanThanh }
  }
  danhSachNhanVienKinhNghiem(maNhanVien: "000001") {
    isResults
    message
    data { id loaiHinhLamViec tenCongTy chucVu boPhan tinhThanhPho thangNamBatDau thangNamKetThuc }
  }
  phatSinhMaNhanVien { isResults message data }
}
```

Mutations: `themNhanVien(input: NhanVienCreateInput!)`,
`suaNhanVien(input: NhanVienUpdateInput!)`, `xoaNhanVien(maNhanVien: String!)`.
Create/update data contains `maNhanVien`; delete data is boolean.
The create/update input supports optional `quanHe`, `quaTrinhDaoTao`, and
`kinhNghiem` lists. For example, include any of these in the employee input:

```graphql
quanHe: [{ loaiQuanHe: "M", hoTen: "Nguyen Thi A", sinhNam: 1970, nguoiPhuThuoc: false, daMat: false }]
quaTrinhDaoTao: [{ mucDaoTao: "D", truongDaoTao: "Truong A", noiDungDaoTao: "Quan tri", thangNamHoanThanh: "06/2018" }]
kinhNghiem: [{ loaiHinhLamViec: "P", tenCongTy: "Cong ty A", chucVu: "Nhan vien", boPhan: "Van hanh", thangNamBatDau: "01/2020", thangNamKetThuc: "05/2024" }]
```

`loaiQuanHe` accepts `M`, `F`, `H`, `W`, `C`, `O`; `mucDaoTao` accepts
`D` or `C`; and `loaiHinhLamViec` accepts `P` or `U`. Experience month/year
values must use `MM/yyyy`; end month/year cannot precede the start.
Preview codes are not reserved. Create generates again under UPDLOCK/HOLDLOCK in the same
UnitOfWorks transaction as insert. Code generation refuses values beyond 999999.

## Verification

Run `dotnet build --no-restore`.
Database integration checks still required against a disposable SQL Server database:
empty-table first code, parallel inserts, rollback, invalid master codes, FK deletion conflicts,
missing employee, all seven display joins, and duplicate active-job deployment checks.

Verified locally: API build and employee workflow checks passed. GraphQL schema checks include the new relationship queries and create-input fields; validation rejected an invalid employment period before writes. The relationship SELECTs were executed against local HRMS successfully. This task did not modify database data or schema.

## Lọc nhân viên theo bộ phận

`danhSachNhanVien` bổ sung tham số tùy chọn `maBoPhan: String`. Các query cũ chỉ truyền keyword vẫn hoạt động. Mã bộ phận được trim, chuỗi trắng tương đương không lọc; mã quá 2 ký tự hoặc chứa khoảng trắng/ký tự ngoài ASCII bị từ chối trước khi truy vấn. Bộ lọc so khớp chính xác MaBoPhan từ công việc IsActive trong NhanVienCongViec, kết hợp AND với keyword; không dùng bộ phận dự kiến tuyển dụng hoặc bộ phận trên hợp đồng cũ. Nhân viên không có công việc hiện tại chỉ xuất hiện ở danh sách không lọc bộ phận. Kết quả rỗng vẫn thành công; endpoint tiếp tục yêu cầu xác thực.

```graphql
query NhanVienTheoBoPhan($maBoPhan: String, $keyword: String) {
  danhSachNhanVien(maBoPhan: $maBoPhan, keyword: $keyword) {
    isResults message
    data { maNhanVien hoTen maBoPhan tenBoPhan maChucVu tenChucVu trangThaiNhanVien }
  }
}
```

UI tạo quyết định sử dụng query này cùng danhSachBoPhan và danhSachChucVu(maBoPhan). Không thêm bảng hoặc thay đổi dữ liệu. Build/restart backend để cập nhật schema.
