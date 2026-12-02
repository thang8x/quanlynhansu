# HRMS Workspace

Mở thư mục `HrmsHotel` bằng **File → Open Folder** trong VS Code. Mã nguồn ASP.NET Core nằm trong `apps/hrms/backend/`. Mã nguồn Vue nằm trong `apps/hrms/frontend/`. SQL runtime đi cùng Backend trong `apps/hrms/backend/Sql/`.

## Build

Backend nhắm `.NET 8`. Dùng SDK hỗ trợ solution `.slnx` để chạy từ thư mục workspace.

```powershell
dotnet restore apps/hrms/backend/HrmsApi.slnx
dotnet build apps/hrms/backend/HrmsApi.slnx --no-restore
```

Frontend dùng npm và lockfile trong `apps/hrms/frontend/`. Chạy từ thư mục workspace.

```powershell
npm --prefix apps/hrms/frontend ci
npm --prefix apps/hrms/frontend run build
npm --prefix apps/hrms/frontend test
```

## Cấu hình khi chạy

Git root nằm tại `HrmsHotel/`. Cấu hình local, dữ liệu runtime và artifacts hiện có được giữ tại `Backend/` và `Fontend/`. Trước khi chạy ứng dụng từ đường dẫn mới, cung cấp cấu hình môi trường qua cơ chế cấp cấu hình của ứng dụng. Frontend nhận `VITE_API_URL` tại thời điểm build. Backend nhận cấu hình ASP.NET Core qua biến môi trường hoặc tệp local được quản lý riêng. Xác minh đường dẫn lưu trữ runtime trước khi khởi động.

Mỗi Dockerfile dùng thư mục app tương ứng làm build context. Workflow Azure vẫn nằm dưới Frontend và chưa được kích hoạt từ Git root. Xem [kế hoạch migration](Docs/Refactor/03_MIGRATION_PLAN.md) để biết phạm vi đã duyệt.
