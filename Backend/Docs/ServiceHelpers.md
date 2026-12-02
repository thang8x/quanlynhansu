# Service helpers

Các service dùng helper trong `HrmsApi.Common`, không cần thêm đăng ký DI hay kế thừa base service.

```csharp
using HrmsApi.Common;
using static HrmsApi.Common.ServiceResults;
using static HrmsApi.Common.ServiceValidation;

Require(Annotations(input), ErrorMessagesCode.Common.InvalidInput);
var user = context.RequireCurrentUserName(ErrorMessagesCode.Common.InvalidCurrentUser);

return await uow.InTransactionAsync(async () =>
{
    var item = await data.SaveAsync(input, user, uow);
    return item == null
        ? Failure<MyDto>(ErrorMessagesCode.Common.InvalidInput)
        : Success(item);
});
```

- `ServiceResults`: tạo `ActionResults<T>` thành công/thất bại. Failure giữ `Data = default(T)`, kể cả kiểu giá trị.
- `ServiceValidation`: `Require` ném `BusinessException`; `Annotations` trả bool; `TryAnnotations` nhận collection lỗi cho module cần trả chi tiết. Validation chỉ áp dụng object hiện tại, không tự duyệt các object con.
- `CurrentUserExtensions`: lấy `NameIdentifier`, fallback `sub`, yêu cầu authenticated. `CurrentUserName()` trả null nếu không hợp lệ; `RequireCurrentUserName(code)` ném lỗi với mã của module. Giới hạn mặc định 20 ký tự; Xếp ca giữ giới hạn 50. Không trim/cắt identity.
- `ServiceTransactions.InTransactionAsync`: dùng cho `ActionResults<T>`, commit chỉ khi `IsResults == true`, rollback khi trả failure hoặc ném exception.
- `ServiceTransactions.TransactionAsync`: dùng cho kết quả thông thường, commit khi action hoàn tất; `false` hoặc `null` vẫn là dữ liệu hợp lệ.

Helper transaction sở hữu transaction do nó mở. Không gọi lồng helper trên cùng unit of work; repository bên trong phải dùng cùng connection/transaction. Begin thất bại không rollback transaction khác. Khi action/commit và rollback cùng lỗi, exception gốc được giữ để service xử lý/log; rollback lỗi sau một kết quả failure được truyền lên service.

Validation nghiệp vụ và ánh xạ lỗi SQL vẫn ở module để giữ nguyên mã lỗi và response hiện tại. Refresh token vẫn đọc claims từ expired token theo luồng riêng, không dùng audit helper yêu cầu authenticated.

Kiểm tra helper:

```powershell
dotnet run --project Tests/CommonChecks/CommonChecks.csproj -p:UseAppHost=false -p:NuGetAudit=false -p:OutputPath=D:/Projects/Hospital/HrmsApi/obj/CommonVerify/CommonChecks/
```
