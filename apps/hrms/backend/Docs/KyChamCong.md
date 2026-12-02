# API Kỳ chấm công

GraphQL CRUD và chuyển trạng thái trên dbo.KyChamCong. Không thay đổi schema, không bổ sung procedure. Toàn bộ validation và quy tắc chuyển trạng thái xử lý trong C#.

## Trạng thái và quy tắc

- O = Mở; C = Chốt; L = Khóa (theo mã hiện có của database).
- Tạo mới luôn O; client không gửi TrangThai hoặc các trường audit/chốt/khóa.
- Chốt: O -> C, ghi NgayChot/NguoiChot và UpdatedAt/UpdatedBy.
- Khóa: C -> L, ghi NgayKhoa/NguoiKhoa và UpdatedAt/UpdatedBy, giữ nguyên thông tin chốt.
- Chỉ O được sửa/xóa. Không chốt lại, khóa lại, khóa trực tiếp O hoặc mở lại kỳ đã chốt/khóa.
- Mỗi năm/tháng chỉ một kỳ; MaKy tự sinh yyyy-MM từ Nam và Thang.
- Khoảng TuNgay..DenNgay là ngày bao gồm cả hai đầu mút; cho phép kỳ cắt qua tháng/năm, không bắt buộc trùng tháng lịch. DenNgay >= TuNgay, Nam 1–9999, Thang 1–12, GhiChu tối đa 500 ký tự.
- Các thao tác ghi dùng transaction. SELECT UPDLOCK/HOLDLOCK giữ khóa dòng/phạm vi đến commit; UPDATE/DELETE còn kiểm tra trạng thái cũ để phát hiện xung đột. Chống tạo trùng đồng thời bằng kiểm tra MaKy hoặc Nam/Thang trong cùng transaction. Không tự thêm index hay constraint.
- JWT bắt buộc. Audit lấy tài khoản đăng nhập (tối đa 50 ký tự ASCII vì cột varchar), thời điểm lấy theo Asia/Ho_Chi_Minh, độ chính xác giây. Hiện dùng quyền đăng nhập như CRUD NgayLe; chưa bổ sung policy phân quyền riêng.

Chốt/khóa trong API này cập nhật trạng thái của kỳ và audit; chưa tính lại công, phát sinh lương hay khóa từng dòng ở bảng chấm công/phân ca khác. Các module sửa dữ liệu công cần kiểm tra trạng thái kỳ nếu muốn chặn thao tác theo kỳ trên toàn hệ thống.

## Tạo mới

```graphql
mutation {
  createKyChamCong(input: {
    nam: 2026
    thang: 10
    tuNgay: "2026-09-21T00:00:00Z"
    denNgay: "2026-10-20T00:00:00Z"
    ghiChu: "Kỳ tháng 10"
  }) {
    isResults
    message
    data { id maKy nam thang tuNgay denNgay trangThai createdAt createdBy }
  }
}
```

MaKy trả về 2026-10, TrangThai=O. Id do SQL IDENTITY sinh. Ngày dùng scalar DateTime theo convention dự án, nên gửi 00:00:00Z; backend lấy phần Date để lưu SqlDbType.Date.

## Danh sách / chi tiết

```graphql
query {
  danhSachKyChamCong(nam: 2026, thang: 10, trangThai: "O") {
    isResults
    message
    data { id maKy nam thang tuNgay denNgay trangThai ngayChot nguoiChot ngayKhoa nguoiKhoa ghiChu }
  }
  thongTinKyChamCong(id: 1) {
    isResults
    message
    data { id maKy trangThai createdAt createdBy updatedAt updatedBy ngayChot nguoiChot ngayKhoa nguoiKhoa }
  }
}
```

Bộ lọc nam/thang/trangThai đều tùy chọn, bỏ để lấy toàn bộ. Sắp theo năm, tháng, Id giảm dần. Không có kết quả trả data=[].

## Sửa / xóa

```graphql
mutation {
  updateKyChamCong(id: 1, input: {
    nam: 2026
    thang: 10
    tuNgay: "2026-09-21T00:00:00Z"
    denNgay: "2026-10-20T00:00:00Z"
    ghiChu: "Cập nhật ghi chú"
  }) {
    isResults message
    data { id maKy trangThai updatedAt updatedBy }
  }
}
```

```graphql
mutation {
  deleteKyChamCong(id: 1) { isResults message data }
}
```

Xóa vật lý chỉ khi kỳ mở; ràng buộc khóa ngoại trả REFERENCE_CONFLICT. Sửa giữ CreatedAt/CreatedBy và trạng thái. Đổi năm/tháng sẽ sinh lại MaKy và kiểm tra kỳ trùng.

## Chốt công

```graphql
mutation {
  chotCong(id: 1) {
    isResults message
    data { id maKy trangThai ngayChot nguoiChot updatedAt updatedBy }
  }
}
```

## Khóa công

```graphql
mutation {
  khoaCong(id: 1) {
    isResults message
    data { id maKy trangThai ngayChot nguoiChot ngayKhoa nguoiKhoa updatedAt updatedBy }
  }
}
```

## Mã lỗi

Các mã riêng khai báo tại Constants/KyChamCongConstants.cs và bổ sung vào Docs/fe-error-messages.vi.json:

- KY_CHAM_CONG_NOT_FOUND: không tồn tại kỳ.
- KY_CHAM_CONG_DUPLICATE: trùng mã kỳ hoặc năm/tháng.
- KY_CHAM_CONG_INVALID_DATE_RANGE: khoảng ngày sai.
- KY_CHAM_CONG_INVALID_STATUS: trạng thái không thuộc O/C/L.
- KY_CHAM_CONG_NOT_EDITABLE: kỳ không còn mở để sửa/xóa.
- KY_CHAM_CONG_ALREADY_CLOSED: kỳ đã chốt.
- KY_CHAM_CONG_ALREADY_LOCKED: kỳ đã khóa.
- KY_CHAM_CONG_MUST_CLOSE_FIRST: phải chốt trước khi khóa.
- KY_CHAM_CONG_UPDATE_CONFLICT: thay đổi đồng thời/số dòng không đúng, transaction rollback.

Lỗi chung dùng constants có sẵn: INVALID_INPUT, INVALID_CURRENT_USER, REFERENCE_CONFLICT, INTERNAL_ERROR.

Kiểm thử: `dotnet run --project Tests/XepCaChecks -- --ky-cham-cong-checks`.

## Bổ sung ranh giới tháng trước khi tạo kỳ

CreateKyChamCong kiểm tra kỳ trùng, sau đó gọi dbo.usp_CC_BoSungRanhGioiThang trước INSERT, trong cùng transaction và connection. Procedure được gọi bằng CommandType.StoredProcedure, truyền @TuThang và @DenThang kiểu date. C# tính TuThang là ngày đầu tháng từ Nam/Thang của kỳ, DenThang=TuThang.AddMonths(2); ví dụ tháng 11/2026 truyền 2026-11-01 và 2027-01-01. Chỉ INSERT khi procedure không ném lỗi và RETURN=0; RETURN khác 0 hoặc exception trả isResults=false, message=FAIL_BOUNARY_MONTHS và rollback. Không sử dụng số dòng ảnh hưởng để quyết định thành công (procedure có thể trả -1 do NOCOUNT).

Tên procedure và mã lỗi đã đưa vào KyChamCongConstants. Không thêm logic vào SQL. Cần cấp quyền EXECUTE cho tài khoản kết nối ứng dụng. Procedure hiện không có tham số OUTPUT. RETURN=0 hoặc kết thúc bình thường được coi là thành công; exception hoặc RETURN khác 0 được coi là lỗi. Nếu tính khoảng hai tháng vượt giới hạn DateTime (cuối năm 9999), trả FAIL_BOUNARY_MONTHS và không INSERT.

