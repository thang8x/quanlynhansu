# Duyệt đơn nghỉ phép

Endpoint `POST /graphql`, dùng `Authorization: Bearer <token>`.
Mutation duyệt **đơn đã tồn tại có `TinhTrang='N'`**, chuyển sang `A`.

```graphql
mutation DuyetDonNghiPhep($input: DuyetDonNghiPhepInput!) {
  duyetDonNghiPhep(input: $input) {
    isResults
    message
    data {
      id
      maNhanVien
      tinhTrang
      nguoiDuyetDon
      ngayDuyet
      soPhanCongCapNhat
      soPhanCongTaoMoi
    }
  }
}
```

Variables:

```json
{ "input": { "id": 123 } }
```

Client chỉ truyền ID. Thời gian nghỉ, loại nghỉ, bộ phận và chức vụ lấy từ `NhanVienNghiPhep`.
`NguoiDuyetDon` lấy claim `MaNhanVien` (chấp nhận khác biệt hoa/thường tên claim);
`NgayDuyet` lấy thời gian backend theo `Asia/Ho_Chi_Minh`.
Admin (`0`), HR (`3`) được duyệt mọi bộ phận. HOD (`4`) chỉ được duyệt đơn và các dòng phân công
thuộc bộ phận trong claim `MaBoPhan`. Các vai trò khác bị từ chối.

## Các ngày đã phân công

Xét dòng chưa hủy (`TrangThai <> '5'`) theo `MaNhanVien` và `NgayLamViec`.
Gán `MaLoaiNghiPhep = NhanVienNghiPhep.LoaiNghiPhep`.

| Ca M6 06:00–12:00 | Thời gian làm còn lại | ToanCa |
| --- | --- | --- |
| Nghỉ 06:00–10:00 | 10:00–12:00 | false |
| Nghỉ 10:00–12:00 | 06:00–10:00 | false |
| Nghỉ 06:00–12:00 hoặc cả ngày | Hai mốc bằng `NgayLamViec 00:00:00` | true |

Không áp dụng ngưỡng tối thiểu 4 giờ của mutation tạo đơn cũ: nghỉ 10:00–12:00 vẫn được duyệt.
Các mốc phân công thực tế được ưu tiên; khi hai mốc là đầu ngày và chưa có dấu nghỉ phép,
giờ trong `CaLamViec` được dùng để xác định ca (gồm `QuaNgay`).
Dòng `DO000` sẵn có với hai mốc 00:00 được ghi nhận nghỉ toàn ca tại chính dòng đó.

Kỳ 01/11/2026 10:00 đến 04/11/2026 10:00: chỉ xét nghỉ một phần ở ngày 01 và 04;
ngày 02 và 03 đặt cả hai mốc về đầu `NgayLamViec`, `ToanCa=true`.
Phần giờ ở ngày đầu/cuối được so với ca của **ngày làm việc** đó, kể cả ca qua đêm.
Nghỉ nằm giữa ca tạo hai đoạn làm việc thì trả `LEAVE_SPLITS_SHIFT` vì bảng chỉ chứa một cặp mốc thời gian.
Ca nằm hoàn toàn ngoài khoảng nghỉ không bị thay đổi. Nếu toàn bộ yêu cầu không tác động dòng nào,
trả `NO_SCHEDULE_FOUND`.

`IsLocked` không chặn duyệt phép. Giữ nguyên `MaCa`, `GioCongChuan`, `HeSoCa`, trạng thái,
nguồn phân công, người thay thế, cờ khóa, ghi chú và audit tạo của dòng đã có.
Chỉ cập nhật các mốc giờ, loại nghỉ, `ToanCa` và audit cập nhật.

## Các ngày chưa phân công

Mỗi ngày từ `TuNgay.Date` đến `DenNgay.Date` được tạo một dòng, kể cả khi chỉ thiếu một số ngày trong kỳ.
Không coi dòng đã hủy là phân công hiện hành.

- `MaCa = '00000'`, là mã quy ước; không yêu cầu tồn tại mã này trong `CaLamViec`.
- `MaLoaiNghiPhep` lấy `LoaiNghiPhep` của đơn (`char(2)` theo schema được cung cấp).
- `NgayLamViec` là ngày tương ứng; hai timestamp đều bằng ngày đó lúc `00:00:00`, `ToanCa=true`.
- `MaNhanVien`, `MaBoPhan`, `MaChucVu` lấy từ đơn nghỉ phép.
- `GioCongChuan=0`, `HeSoCa=1`, `TrangThai='2'`, `NguonPhanCong='1'`, `IsLocked=true`.
- ID lấy từ sequence `dbo.XepCa_PhanCongCaSequence`, audit tạo lấy backend/JWT.

Nếu toàn bộ ngày chưa có ca, nghỉ 01/11–04/11 tạo đúng 4 dòng.
Ngày thiếu ca luôn được lưu nghỉ toàn ngày vì không có mốc ca để suy ra phần giờ còn làm việc.

## Quy ước ngày và tính nhất quán

`DenNgay` có giờ khác 00:00 là mốc kết thúc thực tế của ngày cuối.
`DenNgay` lúc 00:00 biểu diễn **nghỉ hết ngày cuối**, theo quy ước kỳ 01/11–04/11 gồm cả ngày 04/11.
`TuNgay=DenNgay` lúc 00:00 biểu diễn nghỉ một ngày; hai mốc bằng nhau vào giờ khác bị từ chối.
Tối đa 366 ngày lịch mỗi đơn, năm hợp lệ 1753–9998.

Giữ nguyên `SoNgayNghi` đã đăng ký; mutation duyệt không tính lại số ngày từ lịch phân công.
Với schema được cung cấp có tên audit đảo kiểu, `NhanVienNghiPhep.UpdatedAt` (`nvarchar(20)`)
lưu tên tài khoản, `UpdatedBy` (`datetime`) lưu thời điểm cập nhật. Không tự đổi schema.

Toàn bộ đọc/kiểm tra/duyệt/cập nhật/chèn dùng một transaction.
Khóa nhân viên trước, rồi khóa đơn và phạm vi phân công bằng `UPDLOCK,HOLDLOCK`;
kiểm tra đơn nghỉ đã duyệt giao thời gian và các dòng đã có loại nghỉ trước khi ghi.
Hai lượt duyệt đồng thời cùng đơn chỉ áp dụng một lần; lần còn lại nhận `LEAVE_NOT_PENDING`.
Nếu sai số dòng hoặc timestamp phân công thay đổi, rollback cả trạng thái đơn và các dòng lịch.

Đọc lịch một lần, lập kế hoạch bằng dictionary theo ngày; gửi một JSON batch qua `OPENJSON`
để UPDATE/INSERT theo tập hợp. Không gọi SQL riêng cho từng ngày.
SQL Server cần hỗ trợ `OPENJSON` (compatibility level >= 130).
Sequence và unique index phân công hiện hành theo nhân viên/ngày dùng script triển khai
`Sql/XepCa/XepCa_Deploy.sql` của module hiện có; không tự chạy migration khi khởi động API.

Mutation cũ `taoNhanVienNghiPhep` tạo đơn đã duyệt ngay (`A`). Luồng duyệt mới dành cho các đơn `N`
đã được ghi nhận bởi luồng đăng ký; không gọi mutation duyệt mới tiếp sau mutation tạo đơn cũ.

## Lỗi

Lỗi nghiệp vụ trả `isResults=false`, `data=null`, `message`:

| Mã | Ý nghĩa |
| --- | --- |
| `INVALID_INPUT` | ID hoặc dữ liệu mã không hợp lệ |
| `LEAVE_NOT_FOUND` | Không tìm thấy đơn |
| `LEAVE_NOT_PENDING` | Đơn không còn ở trạng thái N |
| `ACCESS_DENIED` | Không có quyền, thiếu mã nhân viên duyệt hoặc sai bộ phận |
| `EMPLOYEE_NOT_FOUND` | Nhân viên trên đơn không tồn tại |
| `LEAVE_TYPE_INVALID` | Loại nghỉ không tồn tại/không hoạt động |
| `INVALID_DATE_RANGE` | Khoảng ngày không hợp lệ hoặc vượt 366 ngày |
| `LEAVE_OVERLAP` | Đã có đơn duyệt giao thời gian hoặc phân công đã được gắn loại nghỉ |
| `MULTIPLE_SHIFTS_UNSUPPORTED` | Nhiều dòng phân công hiện hành trong cùng ngày |
| `SCHEDULE_DURATION_UNSUPPORTED` | Thời gian ca không hợp lệ |
| `LEAVE_SPLITS_SHIFT` | Nghỉ ở giữa ca, cần biểu diễn hai đoạn giờ làm |
| `NO_SCHEDULE_FOUND` | Không có ca nào bị ảnh hưởng và không có ngày trống cần tạo |
| `PHAN_CONG_CA_UPDATE_CONFLICT` | Sai số dòng cập nhật/chèn; rollback toàn bộ |
| `INTERNAL_ERROR` | Lỗi ngoài dự kiến, chi tiết chỉ ghi log |

## Kiểm thử

```powershell
dotnet build Tests/LeaveApprovalChecks/LeaveApprovalChecks.csproj -o bin/LeaveApprovalChecksVerify
dotnet bin/LeaveApprovalChecksVerify/LeaveApprovalChecks.dll
dotnet bin/LeaveApprovalChecksVerify/LeaveApprovalChecks.dll --sql
```

Bộ SQL tạo fixture riêng và sequence riêng trong tempdb, không sửa bảng nghiệp vụ.
Kiểm tra giờ đầu/cuối ca, nhiều ngày, ca qua đêm, ca thiếu, quyền truy cập, GraphQL,
rollback khi xung đột và hai transaction duyệt cùng đơn đồng thời.
