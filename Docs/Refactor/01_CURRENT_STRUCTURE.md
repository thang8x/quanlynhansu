# 01 — Cấu trúc hiện tại

Audit ngày 02/12/2026 tại `D:/Projects/Hospital/HrmsHotel`. Kiểm kê tên và đường dẫn đệ quy, gồm tệp ẩn, rồi đối chiếu manifest, entry point, cấu hình, dấu hiệu ứng dụng và các tham chiếu trong source. Cây rút gọn theo nhóm. Nội dung cấu hình nhạy cảm và dữ liệu runtime không được mở.

```text
HrmsHotel/
├── .git/
├── Backend/
│   ├── .git/ (trống), .Ai_Rules/, .gitignore, .gitattributes
│   ├── HrmsApi.slnx, HrmsApi.csproj, Program.cs, Dockerfile
│   ├── Common/, Constants/, Controllers/, Dto/, Infrastructure/
│   ├── Repositories/, Services/, Workers/, Properties/
│   ├── Sql/ (Account, DongBoChamCong, Notifications, Overtime, XepCa…)
│   ├── Tests/ (22 project kiểm tra), Docs/ (database, Notifications…)
│   └── App_Data/, %SystemDrive%/, .tmp/, bin/, obj/ (dữ liệu hoặc sản phẩm cục bộ)
├── Fontend/
│   ├── .git/ (trống), .ai_rules/, .gitignore, .github/workflows/
│   ├── package.json, package-lock.json, index.html, vite.config.ts
│   ├── tsconfig.json, eslint.config.js, Dockerfile, nginx.conf, server.cjs
│   ├── src/ (components, router, stores, services, graphql, modules, views…)
│   └── docs/, public/, stitch-import/, .tmp/, dist/, node_modules/
├── Database/ (trống trước audit)
├── Docs/ (trống trước audit)
├── Tools/ (trống trước audit)
├── AGENT_RESTRUCTURE_HRMS.md
├── AGENT_RESTRUCTURE_REPORT.md
├── README.md
└── REFACTOR_MONOREPO_HRMS_HOTEL_AUDIT.md
```

| Ứng dụng | Thư mục hiện tại | Backend | Frontend | Database | Công nghệ xác minh |
|---|---|---|---|---|---|
| HRMS | `Backend/`, `Fontend/` | `HrmsApi.csproj`, `Program.cs` | `hotel-hr-frontend`, `index.html`, `src/main.ts`, `App.vue` | SQL Server, scripts trong Backend và SQL thiết kế trong Frontend | ASP.NET Core/.NET 8, C#, Hot Chocolate, ADO.NET/Microsoft.Data.SqlClient, Vue 3, TypeScript, Vite, npm, Pinia, Vue Router, Apollo Client |
| Hotel Workspace | Chưa xác định | Chưa xác định | Chưa xác định | Chưa xác định | Không tìm thấy bộ manifest, entry point và nhóm nghiệp vụ độc lập trong workspace |

Hai phần HRMS đối chiếu được qua các nhóm chấm công, ca làm, hợp đồng, tuyển dụng, nghỉ phép, lương và các truy vấn GraphQL tương ứng. `Fontend/server.cjs` là entry point phục vụ frontend bằng Node/Express. Các tệp prototype trong `stitch-import/` và các module có từ “Workspace” trong tên không có bộ project riêng đã xác minh.

- **Git:** Một root tại `D:/Projects/Hospital/HrmsHotel`, nhánh `develop` theo dõi `origin/develop`, HEAD `04d9e0b7679d90d879d22cf79af09b92551e8c8e`, remote `https://github.com/thang8x/quanlynhansu.git`. Cả hai app folder resolve về root cha. Hai marker con là thư mục trống. Không phát hiện `.gitmodules` hoặc gitlink. Không có `.gitignore` ở root, mỗi phần có một tệp riêng. Trước audit, báo cáo cũ đã sửa và tài liệu yêu cầu audit chưa được track.
- **Backend:** Solution tham chiếu project ứng dụng và `.editorconfig`. Hai mươi hai project riêng dưới `Tests/`, mỗi project có entry point kiểm tra riêng, gồm `CommonChecks`, `AttendanceImportChecks`, `XepCaChecks`, `ContractWorkspaceChecks` và `BHXHChecks`. Các project này nằm ngoài solution ứng dụng.
- **Frontend:** Một manifest ứng dụng và npm lockfile tại `Fontend/`. Các script `dev`, `build`, `preview`, `lint`, `format`, `test`, `start` đi qua Vite, ESLint, Prettier, Vitest hoặc Node.
- **Database và Docs:** 317 tệp SQL ngoài sản phẩm build/cache và dữ liệu runtime, gồm 304 dưới `Backend/Sql/` và phần còn lại trong tài liệu hoặc fixture. Có migration, rollback, thủ tục, view, seed và scripts thiết kế. Tài liệu đại diện gồm `Backend/Docs/GRAPHQL_CONTRACT.md`, `Backend/Docs/database/`, `Backend/Docs/Notifications/README.md`, `Fontend/docs/` cùng README workspace và frontend.
- **Tools:** `Tools/` trống. Công cụ PowerShell nằm dưới `Backend/Tests/`. Hai Dockerfile nằm cạnh project tương ứng. Workflow duy nhất tìm thấy nằm dưới `Fontend/.github/workflows/`. Không phát hiện Compose, Maven hay Python manifest như một entry point ứng dụng riêng trong tập kiểm kê source.
