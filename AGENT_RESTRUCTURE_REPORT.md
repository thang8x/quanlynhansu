# Báo cáo tái cấu trúc HRMS — 02/12/2026

## A. Audit

Workspace được kiểm tra tại `D:/Projects/Hospital/HrmsHotel`. Git trả về `not a git repository` tại thư mục cha và cả hai thư mục mã nguồn. Không có mục `.git` ngay tại ba vị trí này. Vì vậy, chưa thể đối chiếu Git root, remote, branch, HEAD, tag, trạng thái working tree hay danh sách tracked/untracked cho Backend và Frontend.

```text
HrmsHotel/
├── Backend/
│   ├── HrmsApi.slnx, HrmsApi.csproj, Dockerfile
│   ├── Controllers/, Infrastructure/, Repositories/, Services/, Workers/
│   └── Docs/, Sql/, Tests/
├── Fontend/
│   ├── package.json, package-lock.json, vite.config.ts, Dockerfile
│   ├── .github/workflows/, public/, src/, docs/
│   └── README.md
├── Database/ (trống)
├── Docs/ (trống)
├── Tools/ (trống)
└── AGENT_RESTRUCTURE_HRMS.md
```

- Backend dùng ASP.NET Core trên `net8.0`. Solution tham chiếu `HrmsApi.csproj` theo đường dẫn tương đối. Project có các mục MSBuild tham chiếu đường dẫn SQL và loại các chương trình kiểm tra dưới `Tests/` khỏi build ứng dụng.
- Frontend dùng Vue/Vite, npm với `package-lock.json` và script `build`, `test` trong manifest. Tên thư mục thực tế là `Fontend`. Cả hai Dockerfile dùng đường dẫn tương đối từ thư mục dự án. Frontend có workflow Azure Static Web Apps và cấu hình Nginx. Không phát hiện tệp Compose trong phần cây đã kiểm tra.
- Backend có scripts, migration, rollback và seed dưới `Sql/`, cùng SQL tham chiếu và tài liệu trong `Docs/`. Frontend có SQL đề xuất trong `docs/`. Các nhóm file này được giữ tại chỗ vì chưa thể xác minh quyền sở hữu Git. Kiểm kê dựa trên tên và vị trí tệp, không xác nhận khả năng áp dụng SQL trên cơ sở dữ liệu.
- Đã kiểm tra sự tồn tại của `appsettings*.json` và `.env*` mà không mở để kiểm tra giá trị cấu hình. Backend có `.Ai_Rules/` và Frontend có `.ai_rules/`. Chưa phát hiện `AGENTS.md` hoặc `.agents/skills/` tại hai thư mục dự án.

## B. Kế hoạch

| Hiện trạng | Đề xuất | Lý do | Git repository sở hữu | Rủi ro/kiểm tra |
|---|---|---|---|---|
| `Backend/` và `Fontend/` | KEEP | Cô lập mã nguồn và giữ đường dẫn build hiện tại | Chưa xác minh | Cần checkout gốc và audit lại |
| SQL, migration, seed, tài liệu và quy tắc hiện có | KEEP | Giữ nguyên đường dẫn và nguồn gốc có thể có của các tệp | Chưa xác minh | Không chạy SQL và không chuyển tệp giữa dự án |
| `Database/`, `Docs/`, `Tools/` trống | KEEP | Dành cho nội dung dùng chung khi xác định được quyền sở hữu | Nằm ở thư mục cha | Chưa có nội dung cần di chuyển |
| Thư mục cha chưa có README hoặc báo cáo | CREATE | Ghi vị trí hiện tại, lệnh build và điều kiện tiếp tục | Thư mục cha | Chỉ tạo đích mới |
| Workspace VS Code, backup branch, `AGENTS.md` và thư mục skills | REVIEW | Cần xác minh checkout và working tree trước khi thiết lập theo Phase C | Cả hai checkout cần xác minh | Không dùng Git init để thay thế lịch sử |
| Tên `Fontend/` | REVIEW | Có thể chuẩn hóa thành `Frontend/` sau khi xác minh hai checkout và các tham chiếu | Frontend, chưa xác minh | Cần rà lại CI, Docker, workspace và đường dẫn ngoài dự án |

## C. Thay đổi

Thêm `README.md` và báo cáo này ở thư mục cha. Cây sau Audit gồm toàn bộ các mục trên và hai tệp Markdown mới. Không di chuyển hoặc đổi tên thư mục, không chỉnh sửa cấu hình/source trong hai thư mục dự án. Phase C cho hai checkout dừng ở bước xác minh Git.

## D. Kiểm tra

- **Git — NOT RUN đối với diff.** Kiểm tra lại root, remote, branch, status và HEAD vẫn cho cùng kết quả tại cả ba vị trí. `git diff --stat` và `git diff --check` cần checkout hợp lệ. Kiểm tra khoảng trắng cuối dòng ở hai tài liệu mới không phát hiện lỗi. Không có thao tác tạo hoặc thay đổi metadata Git, commit, push hay merge. Lịch sử gốc cần được xác minh từ hai checkout gốc.
- **Backend restore/build — PASS.** `dotnet build Backend/HrmsApi.slnx` với restore mặc định và thư mục artifacts tạm. Có 18 cảnh báo và 0 lỗi.
- **Backend checks — PASS trong phạm vi CommonChecks.** Build riêng `Backend/Tests/CommonChecks/CommonChecks.csproj` rồi chạy DLL mới với tham số mặc định. Cả 14 kiểm tra dùng dữ liệu giả lập đều qua. Các chương trình kiểm tra Backend khác và chế độ tích hợp SQL — **NOT RUN**.
- **Frontend build — PASS.** Chạy script npm hiện có với dependencies tại chỗ, đầu ra tạm và cờ `--no-emptyOutDir` để bảo vệ `dist/` hiện có. Dùng trực tiếp npm CLI đi kèm Node vì trình khởi chạy `npm.cmd` gặp lỗi truy cập trong môi trường thực thi. Package manager và lockfile giữ nguyên.
- **Frontend test — FAIL.** Chạy script npm `test` với cache Vitest tắt. 118/120 tệp qua và 915/916 test đã thu thập qua. Một suite lỗi khi nạp do `sessionStorage is not defined`. `src/modules/attendance-sync/useAttendanceSyncMock.test.ts` có một assertion phát hiện mẫu gọi API trong mã nguồn mà test yêu cầu tránh. Lỗi được ghi nhận trên bản chép hiện tại, chưa đối chiếu với HEAD gốc.
- **Docker/integration — NOT RUN.** Docker CLI không có trong môi trường. Đã kiểm tra tĩnh các đường dẫn vào Dockerfile. Không khởi động dịch vụ hoặc triển khai.
- **Database — PASS đối với kiểm kê, NOT RUN đối với thực thi.** Có 317 file SQL ngoài các thư mục sinh tự động đã loại trừ, không có file rỗng. Không kết nối database và không thực thi script.

## E. Bàn giao

Cần có hai checkout gốc trong workspace hoặc một bản sao đầy đủ metadata Git của từng checkout, đồng thời giữ lại bản chép hiện tại để đối chiếu các tệp local. Với mỗi checkout đã khôi phục, chạy các lệnh sau trước khi tạo backup branch hoặc lập kế hoạch di chuyển.

```powershell
git rev-parse --show-toplevel
git remote -v
git branch --show-current
git status --short
git log -1 --oneline
git diff --stat
git diff --check
```

Sau khi đối chiếu lịch sử và working tree, chỉ stage các tệp đã duyệt trong repository sở hữu chúng. Nếu có thay đổi repository cần lưu, mẫu lệnh bên dưới dùng tên remote và branch đã xác minh. Hai tài liệu bàn giao hiện nằm ở thư mục cha, ngoài hai checkout.

```text
git add -- <tep-da-duyet>
git diff --cached --stat
git diff --cached --check
git commit -m "Document HRMS workspace conventions"
git push <remote-da-xac-minh> <branch-da-xac-minh>
```

## Audit bổ sung — 02/12/2026

Git hiện nhận diện một repository tại `D:/Projects/Hospital/HrmsHotel`, branch `develop`, HEAD `04d9e0b7679d90d879d22cf79af09b92551e8c8e`, remote `https://github.com/thang8x/quanlynhansu.git`. Cả hai lệnh `git -C Backend rev-parse --show-toplevel` và `git -C Fontend rev-parse --show-toplevel` đều trả về thư mục cha. HEAD theo dõi `Backend/` và `Fontend/` dưới dạng cây thư mục thông thường. Hai thư mục `.git` bên trong vẫn trống.

Working tree của repository cha sạch trước lần cập nhật này. `git diff --stat`, `git diff --check` và `git diff --cached --check` không có đầu ra. Bổ sung này chỉ sửa báo cáo. Kết quả build/test ở phần D thuộc lần kiểm tra trước.

Phase C vẫn chờ xác nhận bố cục Git đích. Nếu cần hai repository độc lập, cần xác định hai checkout gốc có lịch sử riêng. Nếu repository cha là bố cục mong muốn, cần cập nhật phạm vi trong hướng dẫn trước khi tái cấu trúc theo mô hình đó.
