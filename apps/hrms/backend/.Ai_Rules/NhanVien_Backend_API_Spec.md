# ĐẶC TẢ BACKEND API -- NHÂN VIÊN (NhanVien)

> Mục đích: Tài liệu yêu cầu triển khai module Backend API `NhanVien`
> theo **cấu trúc, convention, template và code mẫu hiện có của dự
> án**.\
> Khi implement, ưu tiên sao chép đúng pattern của các module đã có:
> cách đặt namespace, DI, DataAccess/Repository/Service (nếu có), cách
> đọc file SQL, execute query, transaction, logging, exception, response
> model, pagination và GraphQL resolver.
>
> **Không tự tạo kiến trúc mới nếu dự án đã có pattern tương ứng.**

------------------------------------------------------------------------

## 1. Phạm vi chức năng

Xây dựng module `NhanVien` gồm các nghiệp vụ:

1.  Thêm mới nhân viên.
2.  Sửa thông tin nhân viên.
3.  Xóa nhân viên.
4.  Danh sách nhân viên.
5.  Danh sách nhân viên có tìm kiếm.
6.  Xem thông tin chi tiết nhân viên.
7.  Phát sinh mã nhân viên tự động theo định dạng `000001`, `000002`,
    ...
8.  Khi lấy danh sách/chi tiết nhân viên phải lấy thông tin công việc
    hiện tại từ `NhanVienCongViec` với điều kiện `IsActive = 1`.
9.  Các trường mã có kiểu `char(5)` của bảng `NhanVien` phải liên kết
    `MasterCode(MaKey, TenGiaTri)` để trả thêm tên hiển thị.

------------------------------------------------------------------------

## 2. Cấu trúc thư mục yêu cầu

Tuân theo cấu trúc dự án hiện tại. Phần riêng của module `NhanVien` tối
thiểu cần có:

``` text
Sq/
└── NhanVien/
    ├── NhanVien_Insert.sql
    ├── NhanVien_Update.sql
    ├── NhanVien_Delete.sql
    ├── NhanVien_GetList.sql
    ├── NhanVien_GetDetail.sql
    └── NhanVien_GenerateCode.sql

Controller/
└── NhanVien/
    ├── NhanVienMutation.cs
    └── NhanVienQueries.cs
```

Nếu template hiện tại có thêm các thư mục như:

``` text
Models/
Dtos/
Inputs/
Services/
Repositories/
DataAccess/
GraphQL/
Validators/
```

thì tạo file tương ứng **đúng theo module mẫu đang có trong dự án**,
không thay đổi kiến trúc chung.

------------------------------------------------------------------------

## 3. Cấu trúc bảng NhanVien

  ----------------------------------------------------------------------------
  Field                Kiểu dữ liệu                  Required Ghi chú
  -------------------- ---------------- --------------------- ----------------
  MaNhanVien           char(6)                             Có Mã tự động
                                                              `000001...`

  Ho                   nvarchar(10)                        Có 

  TenDem               nvarchar(30)                        Có 

  Ten                  nvarchar(20)                        Có 

  GioiTinh             char(1)                             Có Giá trị giới
                                                              tính theo
                                                              convention dự án

  NgaySinh             date                                Có 

  DanToc               char(5)                             Có MasterCode

  TonGiao              char(5)                             Có MasterCode

  NoiSinh              char(5)                             Có MasterCode

  DiaChiThuongTru      nvarchar(100)                       Có 

  DiaChiLienHe         nvarchar(100)                    Không 

  Email                nvarchar(100)                    Không 

  SoDienThoai          nvarchar(13)                     Không 

  TrinhDoHocVan        char(5)                             Có MasterCode

  TrinhDoChuyenMon     char(5)                             Có MasterCode

  CCCD                 nvarchar(20)                        Có 

  NgayCap              date                                Có 

  NoiCap               char(5)                             Có MasterCode

  NgayTuyenDung        date                                Có 

  SoTaiKhoanNganHang   nvarchar(20)                     Không 

  NganHang             char(5)                          Không MasterCode

  SoBaoHiemXaHoi       nvarchar(20)                     Không 

  MaSoThueCaNhan       nvarchar(20)                     Không 

  NgayCapMaSo          date                             Không 

  SoNguoiPhuThuoc      int                              Không 

  TrangThaiNhanVien    char(1)                          Không 

  NgayNghiViec         date                             Không 

  CreatedAt            datetime                      Hệ thống Khi thêm mới

  CreatedBy            nvarchar(20)                  Hệ thống User hiện tại
                                                              theo pattern dự
                                                              án

  UpdatedAt            datetime                      Hệ thống Khi cập nhật

  UpdatedBy            nvarchar(20)                  Hệ thống User hiện tại
                                                              theo pattern dự
                                                              án
  ----------------------------------------------------------------------------

> Lưu ý: Required ở DTO/Input phải đối chiếu thêm constraint thực tế của
> DB và convention validation trong dự án.

------------------------------------------------------------------------

## 4. Các bảng liên quan

### 4.1. NhanVienCongViec

Các cột dùng trong nghiệp vụ:

``` text
MaNhanVien
MaBoPhan
MaChucVu
IsActive
```

Quy tắc:

``` sql
IsActive = 1
```

Mỗi nhân viên chỉ lấy **01 record công việc đang active**.

Nếu dữ liệu thực tế có nhiều hơn 01 record `IsActive = 1`, ưu tiên
record mới nhất theo khóa/ngày hiệu lực mà schema dự án đang có. Nếu
bảng không có cột xác định thứ tự, cần xử lý/constraint để bảo đảm mỗi
`MaNhanVien` chỉ có một record active.

### 4.2. BoPhan

``` text
MaBoPhan
TenBoPhan
```

### 4.3. ChucVu

``` text
MaChucVu
TenChucVu
```

### 4.4. MasterCode

``` text
MaKey
TenGiaTri
```

Các field `char(5)` của `NhanVien` cần lấy thêm `TenGiaTri`:

-   `DanToc`
-   `TonGiao`
-   `NoiSinh`
-   `TrinhDoHocVan`
-   `TrinhDoChuyenMon`
-   `NoiCap`
-   `NganHang`

Không dùng một alias `MasterCode` chung. Mỗi field phải `LEFT JOIN`
riêng và alias rõ ràng.

Ví dụ:

``` sql
LEFT JOIN MasterCode MC_DanToc
    ON MC_DanToc.MaKey = NV.DanToc
LEFT JOIN MasterCode MC_TonGiao
    ON MC_TonGiao.MaKey = NV.TonGiao
LEFT JOIN MasterCode MC_NoiSinh
    ON MC_NoiSinh.MaKey = NV.NoiSinh
LEFT JOIN MasterCode MC_TrinhDoHocVan
    ON MC_TrinhDoHocVan.MaKey = NV.TrinhDoHocVan
LEFT JOIN MasterCode MC_TrinhDoChuyenMon
    ON MC_TrinhDoChuyenMon.MaKey = NV.TrinhDoChuyenMon
LEFT JOIN MasterCode MC_NoiCap
    ON MC_NoiCap.MaKey = NV.NoiCap
LEFT JOIN MasterCode MC_NganHang
    ON MC_NganHang.MaKey = NV.NganHang
```

Kết quả trả về nên có cả mã và tên, ví dụ:

``` text
DanToc
TenDanToc
TonGiao
TenTonGiao
...
NganHang
TenNganHang
```

------------------------------------------------------------------------

# 5. SQL cho từng nghiệp vụ

## 5.1. `Sq/NhanVien/NhanVien_GenerateCode.sql`

Yêu cầu phát sinh mã `char(6)`:

``` sql
SELECT RIGHT(
    '000000' + CAST(
        ISNULL(MAX(TRY_CAST(MaNhanVien AS INT)), 0) + 1
        AS VARCHAR(6)
    ),
    6
) AS MaNhanVien
FROM NhanVien WITH (UPDLOCK, HOLDLOCK)
WHERE TRY_CAST(MaNhanVien AS INT) IS NOT NULL;
```

### Yêu cầu quan trọng

Không được chỉ `SELECT MAX(...) + 1` rồi insert ở hai request độc lập mà
không có transaction/lock vì có thể sinh trùng mã khi nhiều request chạy
đồng thời.

Nghiệp vụ thêm mới phải thực hiện:

``` text
BEGIN TRANSACTION
    Generate MaNhanVien
    Insert NhanVien
COMMIT
```

theo transaction abstraction hiện có của dự án.

Nếu dự án đã có Sequence/NumberGenerator dùng chung thì **ưu tiên dùng
cơ chế đó** thay vì tự triển khai `MAX + 1`.

------------------------------------------------------------------------

## 5.2. `Sq/NhanVien/NhanVien_Insert.sql`

``` sql
INSERT INTO NhanVien
(
    MaNhanVien,
    Ho,
    TenDem,
    Ten,
    GioiTinh,
    NgaySinh,
    DanToc,
    TonGiao,
    NoiSinh,
    DiaChiThuongTru,
    DiaChiLienHe,
    Email,
    SoDienThoai,
    TrinhDoHocVan,
    TrinhDoChuyenMon,
    CCCD,
    NgayCap,
    NoiCap,
    NgayTuyenDung,
    SoTaiKhoanNganHang,
    NganHang,
    SoBaoHiemXaHoi,
    MaSoThueCaNhan,
    NgayCapMaSo,
    SoNguoiPhuThuoc,
    TrangThaiNhanVien,
    NgayNghiViec,
    CreatedAt,
    CreatedBy
)
VALUES
(
    @MaNhanVien,
    @Ho,
    @TenDem,
    @Ten,
    @GioiTinh,
    @NgaySinh,
    @DanToc,
    @TonGiao,
    @NoiSinh,
    @DiaChiThuongTru,
    @DiaChiLienHe,
    @Email,
    @SoDienThoai,
    @TrinhDoHocVan,
    @TrinhDoChuyenMon,
    @CCCD,
    @NgayCap,
    @NoiCap,
    @NgayTuyenDung,
    @SoTaiKhoanNganHang,
    @NganHang,
    @SoBaoHiemXaHoi,
    @MaSoThueCaNhan,
    @NgayCapMaSo,
    @SoNguoiPhuThuoc,
    @TrangThaiNhanVien,
    @NgayNghiViec,
    GETDATE(),
    @CreatedBy
);

SELECT @MaNhanVien AS MaNhanVien;
```

### Kiểm tra trước khi insert

Theo convention dự án, cần validate tối thiểu:

-   Các trường required.
-   `MaNhanVien` không trùng.
-   `CCCD` không trùng nếu nghiệp vụ quy định unique.
-   Email/điện thoại kiểm tra format nếu dự án có validator.
-   Các mã MasterCode tồn tại nếu có dữ liệu.
-   Không nối chuỗi SQL; bắt buộc parameterized query.

------------------------------------------------------------------------

## 5.3. `Sq/NhanVien/NhanVien_Update.sql`

``` sql
UPDATE NhanVien
SET
    Ho = @Ho,
    TenDem = @TenDem,
    Ten = @Ten,
    GioiTinh = @GioiTinh,
    NgaySinh = @NgaySinh,
    DanToc = @DanToc,
    TonGiao = @TonGiao,
    NoiSinh = @NoiSinh,
    DiaChiThuongTru = @DiaChiThuongTru,
    DiaChiLienHe = @DiaChiLienHe,
    Email = @Email,
    SoDienThoai = @SoDienThoai,
    TrinhDoHocVan = @TrinhDoHocVan,
    TrinhDoChuyenMon = @TrinhDoChuyenMon,
    CCCD = @CCCD,
    NgayCap = @NgayCap,
    NoiCap = @NoiCap,
    NgayTuyenDung = @NgayTuyenDung,
    SoTaiKhoanNganHang = @SoTaiKhoanNganHang,
    NganHang = @NganHang,
    SoBaoHiemXaHoi = @SoBaoHiemXaHoi,
    MaSoThueCaNhan = @MaSoThueCaNhan,
    NgayCapMaSo = @NgayCapMaSo,
    SoNguoiPhuThuoc = @SoNguoiPhuThuoc,
    TrangThaiNhanVien = @TrangThaiNhanVien,
    NgayNghiViec = @NgayNghiViec,
    UpdatedAt = GETDATE(),
    UpdatedBy = @UpdatedBy
WHERE MaNhanVien = @MaNhanVien;

SELECT @@ROWCOUNT AS AffectedRows;
```

Không cho phép sửa `MaNhanVien`.

Nếu `AffectedRows = 0`, API phải trả lỗi/not-found theo response
convention của dự án.

------------------------------------------------------------------------

## 5.4. `Sq/NhanVien/NhanVien_Delete.sql`

Mặc định theo yêu cầu hiện tại là xóa record:

``` sql
DELETE FROM NhanVien
WHERE MaNhanVien = @MaNhanVien;

SELECT @@ROWCOUNT AS AffectedRows;
```

### Chú ý

Trước khi áp dụng hard delete phải kiểm tra convention hiện tại của dự
án:

-   Nếu hệ thống dùng soft delete, chuyển sang đúng pattern soft delete.
-   Nếu `NhanVien` đã được tham chiếu bởi `NhanVienCongViec` hoặc bảng
    nghiệp vụ khác, phải xử lý FK đúng quy định.
-   Không tự `CASCADE DELETE` dữ liệu nghiệp vụ nếu dự án không quy
    định.

------------------------------------------------------------------------

## 5.5. `Sq/NhanVien/NhanVien_GetList.sql`

Danh sách phải lấy công việc active hiện tại:

``` sql
SELECT
    NV.MaNhanVien,
    NV.Ho,
    NV.TenDem,
    NV.Ten,
    LTRIM(RTRIM(
        CONCAT(
            NV.Ho, N' ',
            NULLIF(NV.TenDem, N''), N' ',
            NV.Ten
        )
    )) AS HoTen,

    NV.GioiTinh,
    NV.NgaySinh,

    NV.DanToc,
    MC_DanToc.TenGiaTri AS TenDanToc,

    NV.TonGiao,
    MC_TonGiao.TenGiaTri AS TenTonGiao,

    NV.NoiSinh,
    MC_NoiSinh.TenGiaTri AS TenNoiSinh,

    NV.DiaChiThuongTru,
    NV.DiaChiLienHe,
    NV.Email,
    NV.SoDienThoai,

    NV.TrinhDoHocVan,
    MC_TrinhDoHocVan.TenGiaTri AS TenTrinhDoHocVan,

    NV.TrinhDoChuyenMon,
    MC_TrinhDoChuyenMon.TenGiaTri AS TenTrinhDoChuyenMon,

    NV.CCCD,
    NV.NgayCap,

    NV.NoiCap,
    MC_NoiCap.TenGiaTri AS TenNoiCap,

    NV.NgayTuyenDung,
    NV.SoTaiKhoanNganHang,

    NV.NganHang,
    MC_NganHang.TenGiaTri AS TenNganHang,

    NV.SoBaoHiemXaHoi,
    NV.MaSoThueCaNhan,
    NV.NgayCapMaSo,
    NV.SoNguoiPhuThuoc,
    NV.TrangThaiNhanVien,
    NV.NgayNghiViec,

    CVC.MaBoPhan,
    BP.TenBoPhan,
    CVC.MaChucVu,
    CV.TenChucVu

FROM NhanVien NV

OUTER APPLY
(
    SELECT TOP (1)
        NVCV.MaBoPhan,
        NVCV.MaChucVu
    FROM NhanVienCongViec NVCV
    WHERE NVCV.MaNhanVien = NV.MaNhanVien
      AND NVCV.IsActive = 1

    /* TODO:
       ORDER BY cột ngày hiệu lực / khóa mới nhất theo schema thật của dự án.
       Nếu DB bảo đảm chỉ có 1 IsActive thì có thể bỏ ORDER BY.
    */
) CVC

LEFT JOIN BoPhan BP
    ON BP.MaBoPhan = CVC.MaBoPhan

LEFT JOIN ChucVu CV
    ON CV.MaChucVu = CVC.MaChucVu

LEFT JOIN MasterCode MC_DanToc
    ON MC_DanToc.MaKey = NV.DanToc

LEFT JOIN MasterCode MC_TonGiao
    ON MC_TonGiao.MaKey = NV.TonGiao

LEFT JOIN MasterCode MC_NoiSinh
    ON MC_NoiSinh.MaKey = NV.NoiSinh

LEFT JOIN MasterCode MC_TrinhDoHocVan
    ON MC_TrinhDoHocVan.MaKey = NV.TrinhDoHocVan

LEFT JOIN MasterCode MC_TrinhDoChuyenMon
    ON MC_TrinhDoChuyenMon.MaKey = NV.TrinhDoChuyenMon

LEFT JOIN MasterCode MC_NoiCap
    ON MC_NoiCap.MaKey = NV.NoiCap

LEFT JOIN MasterCode MC_NganHang
    ON MC_NganHang.MaKey = NV.NganHang

WHERE
(
       @Keyword IS NULL
    OR LTRIM(RTRIM(@Keyword)) = N''
    OR NV.MaNhanVien LIKE N'%' + @Keyword + N'%'
    OR NV.Ho LIKE N'%' + @Keyword + N'%'
    OR NV.TenDem LIKE N'%' + @Keyword + N'%'
    OR NV.Ten LIKE N'%' + @Keyword + N'%'
    OR CONCAT(NV.Ho, N' ', NV.TenDem, N' ', NV.Ten)
        LIKE N'%' + @Keyword + N'%'
    OR NV.CCCD LIKE N'%' + @Keyword + N'%'
    OR NV.SoDienThoai LIKE N'%' + @Keyword + N'%'
    OR NV.Email LIKE N'%' + @Keyword + N'%'
    OR BP.TenBoPhan LIKE N'%' + @Keyword + N'%'
    OR CV.TenChucVu LIKE N'%' + @Keyword + N'%'
)

ORDER BY NV.MaNhanVien DESC;
```

### Pagination

Nếu template dự án đang có pagination thì **bắt buộc dùng pagination
theo mẫu dự án**, ví dụ:

``` sql
OFFSET @Offset ROWS
FETCH NEXT @PageSize ROWS ONLY;
```

và phát sinh thêm total count theo đúng response model hiện tại.

Không tự tạo kiểu pagination mới nếu project đã có chuẩn chung.

------------------------------------------------------------------------

## 5.6. `Sq/NhanVien/NhanVien_GetDetail.sql`

Dùng cùng nguyên tắc JOIN của `NhanVien_GetList.sql`, nhưng lọc:

``` sql
WHERE NV.MaNhanVien = @MaNhanVien;
```

API detail phải trả:

-   Toàn bộ thông tin nhân viên cần dùng ở màn hình chi tiết/chỉnh sửa.
-   Tên hiển thị của các field MasterCode.
-   `MaBoPhan`, `TenBoPhan`.
-   `MaChucVu`, `TenChucVu`.
-   Chỉ công việc có `IsActive = 1`.

Có thể tái sử dụng phần SELECT/JOIN từ `NhanVien_GetList.sql`, nhưng vẫn
lưu SQL riêng theo convention yêu cầu mỗi nghiệp vụ một file `.sql`.

------------------------------------------------------------------------

# 6. GraphQL API

## 6.1. `Controller/NhanVien/NhanVienMutation.cs`

Cần có các mutation:

``` graphql
themNhanVien(input: NhanVienCreateInput!): NhanVienPayload!
suaNhanVien(input: NhanVienUpdateInput!): NhanVienPayload!
xoaNhanVien(maNhanVien: String!): MutationResult!
```

Tên method GraphQL thực tế phải theo naming convention/module mẫu của dự
án.

### Khung C# tham khảo

> Đây là khung logic. Khi code thật phải thay interface/model/attribute
> bằng đúng template đang có trong solution.

``` csharp
public class NhanVienMutation
{
    public async Task<NhanVienPayload> ThemNhanVien(
        NhanVienCreateInput input,
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.CreateAsync(input, cancellationToken);
    }

    public async Task<NhanVienPayload> SuaNhanVien(
        NhanVienUpdateInput input,
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.UpdateAsync(input, cancellationToken);
    }

    public async Task<MutationResult> XoaNhanVien(
        string maNhanVien,
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.DeleteAsync(maNhanVien, cancellationToken);
    }
}
```

### `NhanVienCreateInput`

Không nhận từ client:

``` text
MaNhanVien
CreatedAt
UpdatedAt
CreatedBy
UpdatedBy
```

`MaNhanVien` phải do backend tự phát sinh.

`CreatedBy` lấy theo cơ chế current user/auth context hiện có của dự án.

### `NhanVienUpdateInput`

Bắt buộc có:

``` text
MaNhanVien
```

Không cho phép thay đổi `MaNhanVien`.

`UpdatedBy` lấy theo current user/auth context.

------------------------------------------------------------------------

## 6.2. `Controller/NhanVien/NhanVienQueries.cs`

Cần có các query:

``` graphql
danhSachNhanVien(keyword: String, ...pagination): NhanVienListPayload!
thongTinNhanVien(maNhanVien: String!): NhanVien
phatSinhMaNhanVien: String!
```

Nếu mã chỉ dùng nội bộ trong mutation thêm mới thì `phatSinhMaNhanVien`
có thể không public; tuy nhiên theo yêu cầu hiện tại vẫn tạo query để
frontend có thể xem trước mã kế tiếp.

### Khung C# tham khảo

``` csharp
public class NhanVienQueries
{
    public async Task<NhanVienListPayload> DanhSachNhanVien(
        string? keyword,
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.GetListAsync(keyword, cancellationToken);
    }

    public async Task<NhanVienDetail?> ThongTinNhanVien(
        string maNhanVien,
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.GetDetailAsync(maNhanVien, cancellationToken);
    }

    public async Task<string> PhatSinhMaNhanVien(
        [Service] INhanVienService service,
        CancellationToken cancellationToken)
    {
        return await service.GenerateCodeAsync(cancellationToken);
    }
}
```

------------------------------------------------------------------------

# 7. DTO trả về đề xuất

Theo template hiện tại của dự án. DTO danh sách tối thiểu nên có:

``` csharp
public class NhanVienDto
{
    public string MaNhanVien { get; set; } = default!;
    public string Ho { get; set; } = default!;
    public string? TenDem { get; set; }
    public string Ten { get; set; } = default!;
    public string HoTen { get; set; } = default!;

    public string? GioiTinh { get; set; }
    public DateTime? NgaySinh { get; set; }

    public string? DanToc { get; set; }
    public string? TenDanToc { get; set; }

    public string? TonGiao { get; set; }
    public string? TenTonGiao { get; set; }

    public string? NoiSinh { get; set; }
    public string? TenNoiSinh { get; set; }

    public string? DiaChiThuongTru { get; set; }
    public string? DiaChiLienHe { get; set; }
    public string? Email { get; set; }
    public string? SoDienThoai { get; set; }

    public string? TrinhDoHocVan { get; set; }
    public string? TenTrinhDoHocVan { get; set; }

    public string? TrinhDoChuyenMon { get; set; }
    public string? TenTrinhDoChuyenMon { get; set; }

    public string? CCCD { get; set; }
    public DateTime? NgayCap { get; set; }

    public string? NoiCap { get; set; }
    public string? TenNoiCap { get; set; }

    public DateTime? NgayTuyenDung { get; set; }
    public string? SoTaiKhoanNganHang { get; set; }

    public string? NganHang { get; set; }
    public string? TenNganHang { get; set; }

    public string? SoBaoHiemXaHoi { get; set; }
    public string? MaSoThueCaNhan { get; set; }
    public DateTime? NgayCapMaSo { get; set; }
    public int? SoNguoiPhuThuoc { get; set; }

    public string? TrangThaiNhanVien { get; set; }
    public DateTime? NgayNghiViec { get; set; }

    public string? MaBoPhan { get; set; }
    public string? TenBoPhan { get; set; }

    public string? MaChucVu { get; set; }
    public string? TenChucVu { get; set; }
}
```

Điều chỉnh nullable/non-nullable theo schema DB thật.

------------------------------------------------------------------------

# 8. Tìm kiếm danh sách nhân viên

`DanhSachNhanVien` nhận `keyword`.

Tìm gần đúng trên các trường:

``` text
MaNhanVien
Ho
TenDem
Ten
HoTen
CCCD
SoDienThoai
Email
TenBoPhan
TenChucVu
```

Quy tắc:

-   `keyword = null`, rỗng hoặc chỉ có khoảng trắng =\> lấy danh sách
    bình thường.
-   Query phải parameterized.
-   Nếu project có chuẩn normalize keyword/search helper thì dùng chuẩn
    đó.
-   Nếu project có pagination/filter/sort dùng chung thì tích hợp theo
    template hiện tại.
-   Không tải toàn bộ dữ liệu về C# rồi mới search; search phải thực
    hiện tại DB.

------------------------------------------------------------------------

# 9. Quy tắc lấy NhanVienCongViec

Danh sách và chi tiết nhân viên chỉ lấy công việc:

``` sql
NVCV.IsActive = 1
```

Kết quả cần trả:

``` text
MaBoPhan
TenBoPhan
MaChucVu
TenChucVu
```

Quan hệ:

``` text
NhanVien.MaNhanVien
    -> NhanVienCongViec.MaNhanVien

NhanVienCongViec.MaBoPhan
    -> BoPhan.MaBoPhan

NhanVienCongViec.MaChucVu
    -> ChucVu.MaChucVu
```

Không được JOIN trực tiếp `NhanVienCongViec` mà không giới hạn active vì
có thể làm một nhân viên xuất hiện nhiều dòng.

------------------------------------------------------------------------

# 10. Quy tắc MasterCode

Với mỗi field `char(5)`, response cần trả **mã + tên**.

Mapping:

  Field NhanVien     MasterCode.MaKey   Tên trả về
  ------------------ ------------------ ---------------------
  DanToc             DanToc             TenDanToc
  TonGiao            TonGiao            TenTonGiao
  NoiSinh            NoiSinh            TenNoiSinh
  TrinhDoHocVan      TrinhDoHocVan      TenTrinhDoHocVan
  TrinhDoChuyenMon   TrinhDoChuyenMon   TenTrinhDoChuyenMon
  NoiCap             NoiCap             TenNoiCap
  NganHang           NganHang           TenNganHang

Dùng `LEFT JOIN` để không làm mất nhân viên nếu mã cũ chưa có trong
MasterCode.

> Nếu `MasterCode` trong dự án có thêm cột phân
> nhóm/`LoaiMa`/`GroupCode`, phải JOIN thêm điều kiện nhóm theo đúng
> schema thật để tránh trùng `MaKey`.

------------------------------------------------------------------------

# 11. Validation

Tối thiểu kiểm tra:

### Thêm mới

-   `Ho`: required, max 10.
-   `TenDem`: theo DB, max 30.
-   `Ten`: required, max 20.
-   `GioiTinh`: required, max 1.
-   `NgaySinh`: required.
-   `DanToc`: required, max 5.
-   `TonGiao`: required, max 5.
-   `NoiSinh`: required, max 5.
-   `DiaChiThuongTru`: required, max 100.
-   `DiaChiLienHe`: max 100.
-   `Email`: max 100.
-   `SoDienThoai`: max 13.
-   `TrinhDoHocVan`: required, max 5.
-   `TrinhDoChuyenMon`: required, max 5.
-   `CCCD`: required, max 20.
-   `NgayCap`: required.
-   `NoiCap`: required, max 5.
-   `NgayTuyenDung`: required.
-   `SoTaiKhoanNganHang`: max 20.
-   `NganHang`: max 5.
-   `SoBaoHiemXaHoi`: max 20.
-   `MaSoThueCaNhan`: max 20.
-   `SoNguoiPhuThuoc`: nếu có thì \>= 0.

### Sửa

Ngoài validation trên:

-   `MaNhanVien` required.
-   `MaNhanVien` phải tồn tại.
-   Không sửa khóa `MaNhanVien`.

### Xóa

-   `MaNhanVien` required.
-   Nhân viên phải tồn tại.
-   Kiểm tra ràng buộc dữ liệu/FK theo pattern dự án.

------------------------------------------------------------------------

# 12. Transaction và concurrency

Đặc biệt đối với `ThemNhanVien`:

``` text
1. Begin transaction.
2. Lock vùng phát sinh mã.
3. Sinh MaNhanVien kế tiếp.
4. Insert NhanVien.
5. Commit.
6. Nếu lỗi => rollback.
```

Không để logic generate code và insert chạy ngoài cùng transaction.

Nếu query `phatSinhMaNhanVien` chỉ dùng để frontend preview, cần hiểu
rằng mã preview **không được xem là mã đã giữ chỗ**. Mutation
`themNhanVien` vẫn phải sinh/kiểm tra mã lại trong transaction.

------------------------------------------------------------------------

# 13. GraphQL response và error

Phải dùng đúng response/error convention của dự án.

Các trường hợp cần xử lý:

``` text
NHAN_VIEN_NOT_FOUND
INVALID_INPUT
DUPLICATE_CCCD          (nếu CCCD unique theo nghiệp vụ)
INVALID_MASTER_CODE
DELETE_CONFLICT         (nếu có dữ liệu liên quan)
INTERNAL_ERROR
```

Không trả raw SQL exception/stack trace ra client.

Logging dùng logger hiện tại của project.

------------------------------------------------------------------------

# 14. Ví dụ GraphQL

## Thêm nhân viên

``` graphql
mutation {
  themNhanVien(
    input: {
      ho: "Nguyen"
      tenDem: "Van"
      ten: "An"
      gioiTinh: "M"
      ngaySinh: "1995-01-01"
      danToc: "DT001"
      tonGiao: "TG001"
      noiSinh: "NS001"
      diaChiThuongTru: "Da Nang"
      trinhDoHocVan: "HV001"
      trinhDoChuyenMon: "CM001"
      cccd: "012345678901"
      ngayCap: "2020-01-01"
      noiCap: "NC001"
      ngayTuyenDung: "2026-09-01"
    }
  ) {
    maNhanVien
  }
}
```

> Field/tên mutation phải điều chỉnh theo GraphQL naming convention thực
> tế của project.

## Sửa nhân viên

``` graphql
mutation {
  suaNhanVien(
    input: {
      maNhanVien: "000001"
      ho: "Nguyen"
      tenDem: "Van"
      ten: "An"
    }
  ) {
    maNhanVien
  }
}
```

## Xóa nhân viên

``` graphql
mutation {
  xoaNhanVien(maNhanVien: "000001") {
    success
  }
}
```

## Danh sách

``` graphql
query {
  danhSachNhanVien(keyword: "Nguyen") {
    items {
      maNhanVien
      hoTen
      soDienThoai
      email
      maBoPhan
      tenBoPhan
      maChucVu
      tenChucVu
      danToc
      tenDanToc
    }
  }
}
```

## Chi tiết

``` graphql
query {
  thongTinNhanVien(maNhanVien: "000001") {
    maNhanVien
    ho
    tenDem
    ten
    hoTen
    ngaySinh

    danToc
    tenDanToc

    tonGiao
    tenTonGiao

    noiSinh
    tenNoiSinh

    trinhDoHocVan
    tenTrinhDoHocVan

    trinhDoChuyenMon
    tenTrinhDoChuyenMon

    noiCap
    tenNoiCap

    nganHang
    tenNganHang

    maBoPhan
    tenBoPhan
    maChucVu
    tenChucVu
  }
}
```

------------------------------------------------------------------------

# 15. Checklist triển khai

-   [ ] Đọc module backend tương tự đang có trong project trước khi
    code.
-   [ ] Giữ nguyên architecture/template/convention của solution.
-   [ ] Tạo `Sq/NhanVien/`.
-   [ ] Mỗi nghiệp vụ có file `.sql` riêng.
-   [ ] SQL dùng parameter, không concatenate input.
-   [ ] Tạo `Controller/NhanVien/NhanVienMutation.cs`.
-   [ ] Tạo `Controller/NhanVien/NhanVienQueries.cs`.
-   [ ] Thêm mới nhân viên.
-   [ ] Sửa nhân viên.
-   [ ] Xóa nhân viên.
-   [ ] Danh sách nhân viên.
-   [ ] Tìm kiếm danh sách.
-   [ ] Chi tiết nhân viên.
-   [ ] Sinh mã tự động `000001...`.
-   [ ] Generate code + insert cùng transaction.
-   [ ] JOIN `NhanVienCongViec` chỉ `IsActive = 1`.
-   [ ] JOIN `BoPhan`.
-   [ ] JOIN `ChucVu`.
-   [ ] JOIN riêng từng `MasterCode` cho các field `char(5)`.
-   [ ] Trả cả mã và tên MasterCode.
-   [ ] Validation đúng length/required.
-   [ ] Dùng pagination chuẩn của dự án nếu đã có.
-   [ ] Dùng auth/current user để set `CreatedBy`, `UpdatedBy`.
-   [ ] Dùng logging/error handling chuẩn của dự án.
-   [ ] Không trả raw exception cho GraphQL client.
-   [ ] Viết test theo pattern test hiện có nếu project đã có test
    project.

------------------------------------------------------------------------

# 16. Chỉ dẫn cho AI/Copilot khi dùng file này trong Visual Studio

Khi triển khai từ tài liệu này:

1.  **Đầu tiên hãy đọc code mẫu/module tương tự trong solution.**
2.  Xác định chính xác:
    -   framework GraphQL đang dùng;
    -   convention `Query`/`Mutation`;
    -   DI;
    -   service/repository/data access;
    -   cách load file `.sql`;
    -   connection/transaction;
    -   response model;
    -   exception handling;
    -   current user;
    -   pagination;
    -   validator.
3.  Sau đó implement `NhanVien` bằng cách **bám sát code mẫu đó**.
4.  Không tự thêm framework, package hoặc architecture mới.
5.  Không nhúng SQL trực tiếp trong Controller nếu project đang quy định
    SQL ở thư mục `Sq`.
6.  Không tự đổi tên bảng/cột.
7.  Nếu schema thật khác tài liệu, ưu tiên schema/code hiện hữu của
    project và ghi chú phần khác biệt.
8.  Các đoạn C#/SQL trong tài liệu này là đặc tả/khung tham khảo; code
    cuối phải compile theo solution thực tế.

------------------------------------------------------------------------

## Kết quả mong muốn

Sau khi hoàn thành, module `NhanVien` phải hỗ trợ đầy đủ:

``` text
Mutation
├── ThemNhanVien
├── SuaNhanVien
└── XoaNhanVien

Query
├── DanhSachNhanVien
├── ThongTinNhanVien
└── PhatSinhMaNhanVien
```

với dữ liệu danh sách/chi tiết bao gồm:

``` text
NhanVien
+ MasterCode descriptions
+ NhanVienCongViec active
+ BoPhan
+ ChucVu
```

và mã nhân viên được backend sinh tự động:

``` text
000001
000002
000003
...
```
