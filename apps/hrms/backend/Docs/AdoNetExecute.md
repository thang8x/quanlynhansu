# Gọi stored procedure và CRUD List<T>

Inject IAdoNetExecute vào repository. DbHelper và các repository SQL nhúng hiện có vẫn hoạt động như trước.

## Đọc dữ liệu

```csharp
var rows = await ado.QueryAsync<MyDto>("dbo.My_GetList", parameters,
    cancellationToken: cancellationToken);
using var table = await ado.QueryTableAsync("dbo.My_GetList", parameters,
    cancellationToken: cancellationToken);
```

Hai hàm đọc tập kết quả đầu tiên. DTO cần public setter và constructor không tham số; tên thuộc tính khớp cột không phân biệt hoa/thường.
QueryTableAsync yêu cầu tên cột duy nhất (đặt alias trong SQL).
Cả List và DataTable đều nạp toàn bộ kết quả vào bộ nhớ: phân trang đối với bảng lớn.

## Kết quả nghiệp vụ

```csharp
BusinessResult result = await ado.ExecuteBusinessAsync("dbo.My_Save", parameters,
    cancellationToken: cancellationToken);
```

Store phải trả đúng một tập kết quả, một dòng, gồm IsResult (BIT hoặc INT 0/1, không NULL) và Messages (chuỗi; NULL được chuyển thành chuỗi rỗng).
Dùng SET NOCOUNT ON và không SELECT debug trong store. Lỗi nghiệp vụ trả IsResult = 0;
lỗi SQL dùng THROW để middleware/service ghi log. Không tự động retry thao tác ghi.
BusinessResult không thay thế Dto.ActionResults hiện tại.

## List<T> qua TVP streaming

Ví dụ sau dùng kiểu và store minh họa; tạo chúng theo schema thực tế trước khi gọi.
Không thay đổi database tự động.

```csharp
using Microsoft.Data.SqlClient.Server;
using System.Data;

// items: List<ItemUpdate>, có Id (int), Name (string?)
var parameter = TableValuedParameter.Create(
    "@Items", "dbo.ItemUpdateType", items,
    new[] {
        new SqlMetaData("Id", SqlDbType.Int),
        new SqlMetaData("Name", SqlDbType.NVarChar, 200)
    },
    (record, item) => {
        record.SetInt32(0, item.Id);
        if (item.Name != null) record.SetString(1, item.Name);
    },
    cancellationToken);

var result = await ado.ExecuteBusinessAsync(
    "dbo.Item_UpdateList", new[] { parameter },
    cancellationToken: cancellationToken);
```

Thứ tự, kiểu, độ dài và precision/scale metadata phải khớp SQL table type.
Helper tái sử dụng một SqlDataRecord, reset các cột về NULL mỗi dòng và không tạo DataTable.
Không sửa list khi lệnh đang chạy; tạo bộ SqlParameter mới cho mỗi lần gọi.
List rỗng được gửi dưới dạng TVP rỗng; store quyết định là no-op hay lỗi nghiệp vụ.
Một store có thể nhận nhiều TVP cùng các tham số đơn.

```sql
CREATE TYPE dbo.ItemUpdateType AS TABLE
(
    Id INT NOT NULL PRIMARY KEY,
    Name NVARCHAR(200) NULL
);
GO
-- Bảng dbo.Item là ví dụ, không phải bảng đã xác nhận trong dự án.
CREATE OR ALTER PROCEDURE dbo.Item_UpdateList
    @Items dbo.ItemUpdateType READONLY
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    IF NOT EXISTS (SELECT 1 FROM @Items)
    BEGIN
        SELECT CAST(0 AS BIT) AS IsResult, N'Danh sách trống.' AS Messages;
        RETURN;
    END;

    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @Expected INT = (SELECT COUNT(*) FROM @Items);
        UPDATE target
        SET target.Name = source.Name
        FROM dbo.Item AS target
        JOIN @Items AS source ON source.Id = target.Id;

        IF @@ROWCOUNT <> @Expected
        BEGIN
            ROLLBACK TRANSACTION;
            SELECT CAST(0 AS BIT) AS IsResult,
                   N'Có dòng không tồn tại; đã hủy cập nhật.' AS Messages;
            RETURN;
        END;

        COMMIT TRANSACTION;
        SELECT CAST(1 AS BIT) AS IsResult, N'Cập nhật thành công.' AS Messages;
    END TRY
    BEGIN CATCH
        IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH;
END;
```

Ví dụ SQL trên tự quản lý transaction, gọi không truyền UnitOfWorks.
INSERT dùng INSERT ... SELECT FROM @Items; DELETE dùng DELETE ... JOIN @Items.
Không lặp gọi store cho từng dòng, không chạy Task.WhenAll trên cùng transaction.

## Kết hợp UnitOfWorks

Nếu cần nhiều store cùng transaction, để UnitOfWorks sở hữu transaction và các store tham gia
không tự COMMIT/ROLLBACK transaction ngoài. Bắt đầu UoW trước khi truyền connection/transaction:

```csharp
await uow.BeginTransactionAsync();
try
{
    var result = await ado.ExecuteBusinessAsync("dbo.StoreParticipatingInTransaction",
        parameters, uow.Connection, uow.Transaction, cancellationToken);
    if (!result.IsResult)
    {
        await uow.RollbackAsync();
        return result;
    }
    await uow.CommitAsync();
    return result;
}
catch
{
    await uow.RollbackAsync();
    throw;
}
```

Helper không tự commit/rollback kể cả khi IsResult = false. Connection ngoài phải mở.
Có thể chỉ truyền transaction; helper lấy connection tương ứng và không dispose nó.
Timeout dùng Database:CommandTimeoutSeconds (mặc định 120 giây).

## Đề xuất cho dữ liệu lớn

- Mặc định: TVP streaming + SQL xử lý theo tập, index khóa join trên bảng đích.
- TVP không có thống kê cột: cân nhắc chép sang #temp có index nếu join phức tạp; đo execution plan.
- Import rất lớn: cân nhắc SqlBulkCopy vào staging rồi gọi store trên cùng connection/transaction.
  Đây là đề xuất, chưa triển khai bulk vì cần xác định schema, khóa và quy tắc nghiệp vụ.
- Không đặt ngưỡng chuyển bulk chỉ theo số dòng; benchmark theo độ rộng dòng, index, log và concurrency.
- Batching nhiều lần commit làm mất tính nguyên tử toàn bộ danh sách; chỉ dùng khi nghiệp vụ chấp nhận.
