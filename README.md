# HRMS Workspace

Mở thư mục `HrmsHotel` bằng **File → Open Folder** trong VS Code. Mã nguồn ASP.NET Core nằm trong `Backend/`. Mã nguồn Vue nằm trong `Fontend/`, theo tên thư mục hiện tại.

## Build

Backend nhắm `.NET 8`. Dùng SDK hỗ trợ solution `.slnx` để chạy từ thư mục workspace.

```powershell
dotnet restore Backend/HrmsApi.slnx
dotnet build Backend/HrmsApi.slnx --no-restore
```

Frontend dùng npm với `Fontend/package-lock.json`. Với bản checkout đã được xác minh và cần cài dependencies, chạy `npm ci` trong `Fontend/`. Sau khi có dependencies, chạy từ thư mục workspace.

```powershell
npm --prefix Fontend run build
npm --prefix Fontend test
```

## Git

Workspace hiện là bản chép mã nguồn. Cần xác minh hai checkout gốc trước khi tạo backup branch hoặc thay đổi bố cục dự án. Xem [báo cáo tái cấu trúc](AGENT_RESTRUCTURE_REPORT.md) để biết kết quả kiểm tra và các bước tiếp theo.
