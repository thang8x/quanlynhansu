# 02 — Kiểm tra source và khả năng tách ứng dụng

Kiểm kê 1.441 tệp trước khi tạo báo cáo, sau khi loại metadata Git, thư mục dependency, build, cache và dữ liệu runtime khỏi tập phân tích nội dung. Quét đệ quy metadata riêng và đối chiếu Git index cho các nhóm đã loại. Phân tích nội dung theo manifest, entry point và mẫu tham chiếu trên diện rộng. Đây là kiểm tra tĩnh, không phải kiểm duyệt thủ công từng dòng hoặc xác nhận workflow production.

## Backend và Frontend

- `Backend/Program.cs` đăng ký REST controllers, GraphQL, CORS, xác thực và phân quyền. Các thư mục Repository, Service, Infrastructure và Workers là các nhóm hiện có. Solution và project đủ để xác định lệnh build. `Backend/Docs/AttendanceSync.config.example.json` và `AttendanceImportV2.config.example.json` là mẫu theo tính năng. Chưa thấy `appsettings.example.json` chung.
- `Fontend/index.html` dẫn vào Vite và `src/main.ts` khởi tạo Vue/Pinia. Router, stores, Apollo và REST services nằm trong `src/`. `VITE_API_URL` được đọc ở Apollo, tải báo cáo và một số services. Chưa thấy `.env.example`. Vite và TypeScript có alias nội bộ cần kiểm tra cùng nhau khi đổi working directory. npm lockfile hiện hữu.
- `Fontend/.github/workflows/azure-static-web-apps-gray-island-0127bff1e.yml` mang tên tệp Static Web Apps nhưng pipeline khai báo Azure **App Service** qua `azure/webapps-deploy`, sau `npm ci` và `npm run build`. Workflow nằm dưới Frontend nên GitHub Actions của root hiện tại không tự tìm thấy tại vị trí này. Cần xác nhận deployment đang chạy từ đâu trước khi đưa workflow lên root để tránh kích hoạt ngoài ý muốn.
- Docker Backend restore/publish từ context Backend. Docker Frontend lấy manifest npm, build `dist/`, rồi dùng Nginx. Cần giữ hai context độc lập. Solution, npm scripts, test console và workflow được kiểm tra tĩnh. Không chạy restore, build, test hay deploy trong lượt audit này. Kết quả cũ trong báo cáo trước không dùng làm baseline mới.

## Database và công cụ

- `Backend/Sql/ChucVu_BoPhan_CreateTables.sql` và các SQL theo module có DDL. Có stored procedure và view, ví dụ `Sql/DoiSoatChotCong/spTaoKyDoiSoatCong.sql` và `Sql/NhanVienNghiPhep/VwLichSuNhanVienNghiPhep.sql`. Migration/rollback hiện diện trong Notifications, Overtime và tài liệu Attendance Import. Seed và hướng dẫn riêng nằm tại `Backend/Sql/HRMSTestData/`.
- Chưa xác minh được script tạo toàn bộ database từ đầu, trình tự triển khai chung cho mọi module hoặc backup SQL Server trong workspace. Chưa xác minh được danh mục function nghiệp vụ hoàn chỉnh. Sáu tệp `.db` dưới `Backend/%SystemDrive%/ProgramData/Microsoft/Windows/Caches/` có đường dẫn cache Windows. SQL payroll trong `Fontend/docs/` được đặt tên là bản đề xuất. Cần chủ database xác nhận baseline schema và thứ tự áp dụng trước khi chạy script.
- Các PowerShell như `RunReviewChecks.ps1`, `RunPerformance.ps1` và `RunIsolatedSqlChecks.ps1` dùng `$PSScriptRoot` và `Join-Path`. Các test và tài liệu còn có tham chiếu đến vị trí chạy, output hoặc đường dẫn cũ. Các chương trình SQL checks có thể sử dụng môi trường tích hợp nên cần xem lại trước khi chạy.

## Tệp local, artifacts và bản sao cần review

- Git index theo dõi 14.623 tệp trong `Fontend/.tmp/`, 254 trong `Fontend/dist/`, 16 trong `Backend/App_Data/` và 6 trong `Backend/%SystemDrive%/`. `node_modules/` ở cấp Frontend và `bin/`, `obj/` ở cấp Backend hiện hữu với 0 tệp tracked ở các prefix này. Ignore rule không loại được tệp đã tracked. Kiểm kê artifact riêng trước khi quyết định xử lý và giữ bản lưu nếu có dữ liệu cần bảo toàn.
- Các tên lặp gồm 23 `Program.cs` theo entry point ứng dụng/test, 7 `code.html` trong nhóm prototype, hai `Dockerfile`, hai `RunIsolatedSqlChecks.ps1` và nhiều `README.md`. Trùng tên là dấu hiệu cần đối chiếu vai trò, chưa đủ để xác nhận trùng nội dung. `integration.patch`, `.tmp-stitch-list-projects.json`, `stitch-import/` và tài liệu/schema cùng chức năng cần xác định chủ sở hữu trước khi gom hoặc bỏ theo dõi.
- Chỉ ghi nhận tên tệp cần bảo vệ. `Backend/appsettings.json`, `appsettings.Development.json`, `attendance-import.json`, `HrmsApi.http` và một số `Properties/serviceDependencies*.json` có trong index. `Fontend/.env.development` và `.env.production` tồn tại tại máy nhưng không có trong index. Cần rà lại các tệp user/publish profile, dữ liệu import trong `App_Data/` và artifact deploy. Chưa xác minh giá trị hoặc xác nhận có secret trong các tệp này.

## Cần xác nhận trước khi migration

1. Nguồn checkout của Hotel Workspace nếu dự kiến nhập thêm ứng dụng.
2. Baseline database, chủ sở hữu dữ liệu runtime và chính sách đối với `.tmp/`, `dist/`, cache và prototype đã track.
3. Workflow Azure đang vận hành, branch trigger, artifact mong đợi và cách cung cấp cấu hình môi trường.
4. Phạm vi thay đổi báo cáo cũ và tài liệu yêu cầu audit đang có trong working tree trước khi lập baseline refactor.
