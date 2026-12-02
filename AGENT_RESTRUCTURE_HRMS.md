# Codex Agent — Tái cấu trúc Workspace HRMS

> **Mục tiêu:** Tái cấu trúc thư mục HRMS sau khi người dùng đã chép các repository vào vị trí mới, giúp dự án dễ quản lý bằng VS Code/Codex, nhưng vẫn giữ Backend và Frontend là hai GitHub repository độc lập.
>
> **Phạm vi:** Chỉ làm việc trong thư mục HRMS Workspace mà người dùng đang mở. Không đụng đến các dự án Hospital khác như HotelService, Restaurant hoặc repository ngoài phạm vi này.

---

## 1. Quy tắc bắt buộc

1. Trước khi thao tác, xác định workspace root bằng đường dẫn thư mục hiện tại và kiểm tra cây thư mục thực tế. Không giả định tên hoặc vị trí file nếu chưa kiểm tra.
2. Backend và Frontend là **hai Git repository riêng biệt**. Không tạo Git repository ở thư mục HRMS cha; không gộp hai repository; không di chuyển hoặc xóa thư mục `.git`.
3. Giữ nguyên Git history, remote URL, branch, tag, commit và cấu hình Git. Không dùng:
   - `git reset --hard`
   - `git clean -fd`
   - force push
   - `git filter-branch`
   - rewrite/squash history
   - xóa hoặc tạo lại `.git`
4. Không xóa file, thư mục, source code, SQL, migration, tài liệu hoặc cấu hình chỉ vì có vẻ cũ/trùng lặp. Đưa các mục nghi vấn vào báo cáo và chờ người dùng quyết định.
5. Không thay đổi nghiệp vụ, API contract, GraphQL schema, Database schema, quy tắc chấm công/tính lương, JWT/RBAC hoặc hành vi ứng dụng trong task tái cấu trúc này.
6. Không ghi đè file đích đã tồn tại. Nếu có xung đột tên hoặc nội dung, dừng thao tác liên quan và báo cáo.
7. Không đưa secret, connection string có mật khẩu, JWT secret, API key hoặc dữ liệu nhạy cảm vào tài liệu, log, commit hay báo cáo.
8. Không commit hoặc push thay người dùng. Hoàn tất thay đổi trên working tree và trình bày các lệnh Git đề xuất.
9. Không chạy SQL có khả năng thay đổi/xóa dữ liệu. Chỉ kiểm tra và sắp xếp file script.
10. Nếu không thể xác minh một điều kiện an toàn, dừng phần việc phụ thuộc điều kiện đó; không đoán.

## 2. Cấu trúc đích mong muốn

Sử dụng cấu trúc sau làm **định hướng**, không được ép buộc nếu repository hiện tại có cấu trúc hợp lý hoặc build/config phụ thuộc vào vị trí khác:

```text
HRMS/
├── Backend/                  # Git repository Backend hiện có
│   ├── .git/
│   ├── source/project files...
│   ├── .agents/
│   │   └── skills/
│   └── AGENTS.md
│
├── Frontend/                 # Git repository Frontend hiện có
│   ├── .git/
│   ├── source/project files...
│   ├── .agents/
│   │   └── skills/
│   └── AGENTS.md
│
├── Database/                 # SQL scripts nếu chưa thuộc repo nào
├── Docs/                     # Tài liệu kiến trúc/nghiệp vụ dùng chung
├── Tools/                    # Công cụ phát triển dùng chung
├── HRMS.code-workspace
├── README.md
└── AGENT_RESTRUCTURE_REPORT.md
```

### Quyết định về Database, Docs và Tools

- Trước tiên xác định chúng hiện đang nằm trong repository nào và có được Git theo dõi hay không.
- Nếu Database/Docs thuộc Backend hoặc Frontend repository, giữ trong repository đó trừ khi có lý do rõ ràng và migration path an toàn.
- Nếu là tài liệu/file dùng chung chưa được Git quản lý, có thể đặt ở Workspace root.
- Không tạo repository thứ ba chỉ để “đẹp cấu trúc” nếu người dùng chưa yêu cầu.
- Không tạo nested Git repository ngoài hai repository đã xác định.
- Không chuyển file từ một repository sang repository khác nếu việc đó làm mất ownership/lịch sử hoặc cần quyết định chưa được người dùng chốt.

## 3. Phase A — Audit (chỉ đọc)

Thực hiện trước mọi thay đổi:

1. Liệt kê cấu trúc thư mục ở mức đủ để hiểu dự án; bỏ qua các thư mục sinh tự động lớn như `node_modules`, `bin`, `obj`, `.git` khi lập cây tổng quan.
2. Xác định chính xác Git root của Backend và Frontend bằng:
   - `git rev-parse --show-toplevel`
   - `git remote -v`
   - `git branch --show-current`
   - `git status --short`
   - `git log -1 --oneline`
3. Xác nhận hai Git root có độc lập và không nằm lồng trong nhau.
4. Kiểm tra các file quan trọng:
   - `.sln`, `.csproj`, `Directory.Build.*`, `global.json`
   - `package.json`, lockfile, cấu hình build
   - `appsettings*.json` (không in secret)
   - `.env*` (chỉ kiểm tra sự tồn tại, không đọc/in secret)
   - Dockerfile, docker-compose, pipeline CI
   - SQL scripts, migrations, seed data
   - README và tài liệu hiện có
5. Tìm tham chiếu đường dẫn có thể bị ảnh hưởng bởi việc đổi tên/di chuyển thư mục: solution/project references, scripts, Docker context/volume, pipeline, VS Code settings/tasks, đường dẫn tài liệu.
6. Xác định file nào đã được Git theo dõi và file nào là local/untracked. Không đưa file local hoặc secret vào Git.
7. Ghi kết quả vào `AGENT_RESTRUCTURE_REPORT.md` ở Workspace root (nếu chưa tồn tại). Không ghi đè báo cáo cũ; nếu đã tồn tại, tạo phần bổ sung có ngày hoặc tên khác.

**Nếu Backend hoặc Frontend có working tree chưa sạch:** không stash, không reset, không xóa thay đổi. Dừng các thao tác có thể ảnh hưởng repository đó, ghi rõ file thay đổi và yêu cầu người dùng tự commit/backup hoặc xác nhận cách xử lý.

## 4. Phase B — Migration plan

Tạo bảng trong báo cáo:

| Hiện trạng | Đề xuất | Lý do | Git repository sở hữu | Rủi ro/kiểm tra |
|---|---|---|---|---|

Chỉ đề xuất thay đổi cần thiết. Phân loại:
- `KEEP`: giữ nguyên.
- `MOVE`: di chuyển an toàn, không đổi nội dung.
- `RENAME`: đổi tên, cần cập nhật references.
- `CREATE`: tạo file/thư mục mới.
- `REVIEW`: cần người dùng quyết định.

Không tự động thực hiện mục `REVIEW`.

## 5. Phase C — Thực hiện tái cấu trúc an toàn

Sau khi audit, nếu working tree sạch và không có xung đột:

1. Tạo backup branch cho từng repository trước khi chỉnh sửa:
   - Dùng tên có timestamp hoặc tên rõ ràng, ví dụ `backup/pre-workspace-refactor-YYYYMMDD`.
   - Không push backup branch nếu người dùng chưa yêu cầu.
2. Chỉ di chuyển/đổi tên các file hoặc thư mục nằm trong phạm vi đã xác minh.
3. Dùng thao tác filesystem/Git phù hợp để giữ nguyên `.git`; không copy một repository vào bên trong repository khác.
4. Cập nhật những đường dẫn bị ảnh hưởng trong solution, project references, scripts, Docker, CI, workspace và tài liệu.
5. Giữ nguyên package manager và lockfile hiện có. Không đổi npm/pnpm/yarn hoặc cập nhật package version trong task này.
6. Không tự tạo một kiến trúc mới cho Backend/Frontend; giữ conventions và layering hiện tại.
7. Nếu phát hiện file cùng tên, file bị ghi đè, repository lồng nhau, hoặc thao tác có nguy cơ làm mất dữ liệu: dừng, báo cáo, không tự giải quyết bằng cách xóa.
8. Tạo `HRMS.code-workspace` với đường dẫn tương đối tới Backend và Frontend nếu cả hai folder đã được xác minh.
9. Tạo/cập nhật README Workspace để chỉ dẫn cách mở dự án, build và vị trí repository; không đưa secret vào README.
10. Tạo `AGENTS.md` riêng trong Backend và Frontend nếu chưa có. Nếu đã có, đọc và bổ sung có chọn lọc; không ghi đè các quy tắc hiện tại.

## 6. Nội dung AGENTS.md cần có

### Backend AGENTS.md

- Đọc cấu trúc hiện tại trước khi sửa.
- Giữ ASP.NET Core, C#, ADO.NET và GraphQL theo kiến trúc đang có.
- Tuân thủ Repository/Service/DI conventions hiện hữu.
- Không thay đổi Database schema, API hoặc business rules ngoài yêu cầu.
- Kiểm tra authorization, validation, error handling và logging.
- Build/test bằng lệnh thực tế được xác định từ solution/project.

### Frontend AGENTS.md

- Giữ Vue 3 và JavaScript/TypeScript theo hiện trạng repo.
- Tôn trọng component, router, store và API service architecture hiện hữu.
- Không thay UI/business behavior trong task cấu trúc.
- Giữ package manager và lockfile.
- Build/test bằng scripts hiện có trong `package.json`.

### Skills

- Tạo `.agents/skills/` chỉ khi chưa có.
- Không tạo skill giả hoặc skill chỉ có tên. Mỗi skill mới phải có `SKILL.md` với `name`, `description`, quy trình và tiêu chí áp dụng.
- Không di chuyển/xóa Skills đang hoạt động nếu chưa kiểm tra Codex discovery path.

## 7. Phase D — Validation

Chạy các kiểm tra phù hợp với dự án và môi trường hiện có:

### Git — từng repository

- `git rev-parse --show-toplevel`
- `git remote -v`
- `git branch --show-current`
- `git status --short`
- `git log -1 --oneline`

Đảm bảo remote và lịch sử không bị thay đổi. Xem `git diff --stat` và `git diff --check`.

### Backend

- Xác định đúng solution/project.
- Restore và build bằng SDK/runtime phù hợp với dự án.
- Không sửa code nghiệp vụ để “làm cho build xanh” trong phạm vi refactor.
- Nếu build lỗi do môi trường hoặc lỗi có sẵn, ghi rõ.

### Frontend

- Xác định package manager qua lockfile.
- Dùng lệnh build/test hiện có.
- Không xóa lockfile hoặc cài package bằng package manager khác.

### Docker/Integration

- Kiểm tra đường dẫn build context, volume và file compose.
- Chỉ chạy kiểm tra cấu hình nếu không gây thay đổi dữ liệu/dịch vụ ngoài ý muốn.
- Không khởi động/deploy production.

### Database

- Kiểm tra đường dẫn và tính đầy đủ của scripts.
- Không chạy destructive scripts hoặc thay đổi database.

## 8. Phase E — Kết quả bàn giao

Cập nhật `AGENT_RESTRUCTURE_REPORT.md` gồm:

1. Cấu trúc trước và sau.
2. Các thư mục/file đã di chuyển hoặc đổi tên.
3. Các file cấu hình đã cập nhật.
4. Backend Git root, remote (chỉ hiển thị URL, không hiển thị credentials), branch.
5. Frontend Git root, remote (chỉ hiển thị URL, không hiển thị credentials), branch.
6. Xác nhận `.git` và commit history được giữ nguyên.
7. Build/test: PASS, FAIL hoặc NOT RUN, kèm lý do.
8. Các mục cần người dùng xem xét.
9. Các lệnh Git đề xuất để review, commit và push.

Không commit, push hoặc merge tự động.

## 9. Cách làm việc của Agent

- Tiến hành tuần tự; không bỏ qua audit.
- Nêu ngắn gọn kế hoạch trước khi thực hiện thao tác có tác động lớn.
- Không hỏi lại những thông tin có thể xác minh trực tiếp từ repository.
- Không đoán khi có nhiều thư mục/repository tương tự; dùng Git root và remote để phân biệt.
- Hoàn thành phần an toàn có thể làm được; ghi rõ phần nào đã dừng và tại sao.
- Ưu tiên bảo toàn dữ liệu, Git history và khả năng build hơn việc đạt đúng một cây thư mục mẫu.

**Bắt đầu bằng Phase A — Audit.**
