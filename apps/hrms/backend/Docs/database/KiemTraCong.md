# Kiểm tra công và chốt công

Các operation gửi qua `POST /graphql` với JWT. Admin và HR Staff chạy kiểm tra và đọc kết quả. Mutation `chotCong` xác minh lại dữ liệu ngay trong giao dịch cập nhật kỳ.

[Schema GraphQL của module](KiemTraCong.schema.graphql) · [Các query và mutation để dùng trên frontend](KiemTraCong.operations.graphql)

## Chạy kiểm tra công

```graphql
mutation KiemTraCongTheoKy($kyChamCongId: Long!) {
  kiemTraCongTheoKy(kyChamCongId: $kyChamCongId) {
    isResults
    message
    data { result msg }
  }
}
```

```json
{ "kyChamCongId": 42 }
```

`result = 1` nghĩa là đã lưu được kết quả. Điều kiện chốt đọc từ `kiemTraChotCong`. Lần chạy sau cập nhật kết quả hiện hành và tăng `kiemTraLanThu`. Nhật ký cũ được đọc khi kỳ chưa có kết quả theo schema mới.

## Đọc kết quả

```graphql
query KetQuaKiemTraCong($kyChamCongId: Long!, $input: DoiSoatPageInput) {
  ketQuaKiemTraCong(kyChamCongId: $kyChamCongId, input: $input) {
    isResults
    message
    data {
      tongHop {
        kiemTraKyCongId kyChamCongId nguonKetQua
        kiemTraLanThu ngayKiemTraMotNhat ngayChotKyChamCong sanSangChotCong
        tongSoNhanVien tongSoCongHanhChinh tongSoCongXoayCa
        soCongDat soCongKhongDat soCongCanBoSung soCongCanBoSungTangCa soCongCanLogPhep
      }
      chiTiet {
        pageIndex pageSize totalRecords totalPages
        items {
          kiemTraKyCongDetailId bangChamCongNgayId ngayChamCong
          maNhanVien hoTen maBoPhan tenBoPhan maCa loaiHinhLamViec
          congDat maLoi maCanhBao noiDungQuyTac chanChotCong
          boSungCong boSungCa boSungTangCa boSungNghiPhepRefId tangCaRefId
        }
      }
    }
  }
}
```

```json
{ "kyChamCongId": 42, "input": { "pageIndex": 1, "pageSize": 20 } }
```

`nguonKetQua = CU` là lịch sử từ bảng công cũ. `MOI` là kết quả từ view `VwBangChamCongNgay`. `sanSangChotCong` trong tổng hợp mô tả lần chạy đã lưu. Giao diện dùng query dưới đây để biết điều kiện hiện tại.

## Kiểm tra trước khi chốt

```graphql
query KiemTraChotCong($kyChamCongId: Long!) {
  kiemTraChotCong(kyChamCongId: $kyChamCongId) {
    isResults
    message
    data {
      kyChamCongId trangThaiKy sanSangChotCong
      soPhanCaThieuCong soDongBiChan maLyDo lyDo danhSachMaChan
    }
  }
}
```

`danhSachMaChan` là chuỗi mã phân cách bằng dấu phẩy hoặc `null`. Dùng `data.lyDo` khi kỳ chưa sẵn sàng và `message` khi API báo lỗi dữ liệu hoặc cấu hình.

```graphql
mutation ChotCong($id: Long!) {
  chotCong(id: $id) {
    isResults
    message
    data { id trangThai ngayChot nguoiChot }
  }
}
```

Variables cho mutation chốt kỳ:

```json
{ "id": 42 }
```

## Triển khai SQL

Database cần có view, ba bảng theo schema đã duyệt và danh mục `QuyTacKiemTraChotCong` chứa các mã áp dụng. Sao lưu database trước khi đổi khóa ngoại. Chạy hai migration theo thứ tự trong một phiên SQL, dùng một giao dịch ngoài bao cả hai batch và dừng khi có lỗi. Sau khi migration thành công, triển khai backend cùng frontend.

1. `001_KiemTraCongSummary.sql` lưu trữ chi tiết cũ, đổi khóa ngoại và tạo khóa duy nhất theo kỳ.
2. `002_KiemTraCong_TheoKy.sql` cài procedure đánh giá và kiểm tra điều kiện chốt.

Các fixture `KiemTraCongSqlFixture.sql` và `KiemTraCongSqlChecks.sql` trong `Tests/TinhChamCongChecks` dùng database thử. Thứ tự chạy là fixture, hai migration rồi script kiểm tra.
