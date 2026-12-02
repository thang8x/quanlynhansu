# 03 — Kế hoạch Monorepo đề xuất

Giữ Git root tại HrmsHotel. Đặt hai phần của HRMS dưới cùng một ứng dụng và giữ SQL runtime cạnh Backend trong đợt đầu. Chỉ bổ sung Hotel Workspace hoặc shared khi tìm được source độc lập hoặc người dùng thực tế của code dùng chung.

```text
HrmsHotel/
├── .git/
├── .github/workflows/  (sau khi duyệt kích hoạt)
├── .gitignore          (sau khi duyệt chính sách artifacts)
├── apps/hrms/
│   ├── backend/       (giữ Sql/, Tests/, Docs/)
│   └── frontend/      (giữ src/, public/, docs/)
├── Database/, Tools/  (hiện trống)
├── Docs/Refactor/
└── README.md
```

| Đường dẫn hiện tại | Đường dẫn đề xuất | Lý do | Tham chiếu cần kiểm tra hoặc cập nhật | Rủi ro |
|---|---|---|---|---|
| Backend/ | apps/hrms/backend/ | Giữ cây ASP.NET Core nguyên khối | README root, đường dẫn tuyệt đối trong tests và docs, Docker context, profiles | Sai working directory hoặc sao chép dữ liệu runtime |
| Fontend/ | apps/hrms/frontend/ | Đặt cùng ứng dụng HRMS và chuẩn hóa tên | README root, CI working directory, artifact, Docker context | Sai gói deploy hoặc thiếu cấu hình API |
| Backend/Sql/ và Backend/Tests/ | Đi theo Backend | Project đóng gói SQL và checks dùng fixtures | HrmsApi.csproj, publish layout, ProjectReference, PowerShell và lookup SQL | SQL thiếu trong output, check dùng sai fixture |
| Backend/Docs/ và Fontend/docs/ | Đi theo phần sở hữu | Tài liệu API, SQL và UI gắn với component | Link chéo và ví dụ lệnh | Hướng dẫn còn dùng prefix cũ |
| Fontend/.github/workflows/azure-static-web-apps-gray-island-0127bff1e.yml | .github/workflows/ sau khi duyệt | GitHub tìm workflow từ root | Sửa working directory npm, đường dẫn artifact và kiểm tra trigger, secrets | Có thể kích hoạt deploy ngoài ý muốn |
| README.md | Giữ ở root, cập nhật nội dung | Điểm vào Monorepo | Lệnh build/test và đường dẫn | Người dùng chạy theo bố cục cũ |
| Database/, Tools/, Docs/Refactor/ | Giữ | Hai thư mục đầu trống, báo cáo thuộc workspace | Không có phụ thuộc build đã xác minh | Gom nhầm tài liệu hoặc SQL |
| Hai .git con trống | Chờ quyết định riêng | Một Git root đang hoạt động | Xác minh lại bằng git rev-parse | Cần bảo vệ metadata |
| Fontend/.tmp/, Fontend/dist/, Backend/App_Data/, Backend/%SystemDrive%/, tệp env/local | Kiểm kê và quyết định riêng | Có dữ liệu local và artifacts đã tracked | Ignore hiệu dụng, Docker context, packaging và runtime storage | Mất dữ liệu, đưa cấu hình vào artifact |
| .gitignore root | Tạo sau khi duyệt, giữ ignore dự án | Chính sách artifacts cho Monorepo | git check-ignore --no-index | Ignore không bỏ theo dõi tệp đã tracked |
| AGENT_RESTRUCTURE_HRMS.md và báo cáo cũ | Giữ, chốt hướng dẫn có hiệu lực | Tài liệu cũ yêu cầu hai repo | Điểm tham chiếu trong tài liệu | Chỉ đạo mâu thuẫn |

Đợt đầu có **2 cây ứng dụng**, **1 workflow chờ quyết định**, **1 README cần cập nhật** và **1 ignore file root đề xuất tạo**. Có 16.324 đường dẫn được Git theo dõi dưới hai cây, gồm source và artifacts. Số này là số đường dẫn chịu ảnh hưởng nếu đổi cả hai prefix. Có 23 tệp cần xem xét từ lượt quét mẫu đường dẫn hoặc working directory trong C#, PowerShell, Markdown, TS và Vue. Số tệp phải sửa nội dung phụ thuộc phạm vi được duyệt.

## Thứ tự, kiểm tra và rollback

1. **Chốt baseline.** Xác nhận HEAD, remote, working tree và dữ liệu local cần bảo toàn. Sau khi được duyệt, tạo điểm khôi phục và sao lưu riêng tệp untracked/ignored và dữ liệu runtime. Kiểm tra khả năng phục hồi. Ghi baseline build/test trước khi di chuyển.
2. **Backend trước.** Kiểm tra đích trống và di chuyển nguyên cây trong phạm vi được duyệt. Đối chiếu git rename, số lượng file, solution, project references và scripts dựa trên vị trí chạy. Build và publish thử riêng Backend, kiểm tra SQL được đóng gói đúng đường dẫn và chạy CommonChecks. Nếu lỗi, đảo nhóm move và cập nhật đường dẫn về baseline trên nhánh refactor. Giữ các chỉnh sửa có trước.
3. **Frontend sau.** Kiểm tra đích trống, di chuyển nguyên cây và đối chiếu git rename. Giữ npm lockfile. Kiểm tra alias @ giữa Vite và TypeScript, Vite outDir, API URL, Express/Nginx và kiểm tra test theo baseline. Nếu lỗi, đảo riêng nhóm thay đổi Frontend.
4. **Workflow sau cùng.** Xác nhận target Azure, branch trigger, thư mục chạy npm, gói deploy và biến môi trường. Chỉ đưa workflow vào root khi được duyệt kích hoạt. Kiểm tra cấu hình trên môi trường được duyệt. Phục hồi workflow trước thay đổi theo quy trình deploy hiện hành nếu cần rollback.
5. **Kiểm tra tổng thể.** Đối chiếu Git root, remote, lịch sử, số lượng file và diff. Review ignore và artifact trong thay đổi riêng nếu được duyệt. SQL integration chỉ dùng database cô lập đã được kiểm chứng và cấp phép. Rollback database là kế hoạch riêng của chủ database, có backup và kiểm tra khôi phục.

Phê duyệt cần bao gồm bố cục đích, chính sách cho thư mục .git con và artifacts/runtime tracked, workflow Azure, môi trường test và mọi thao tác database. Việc nhập Hotel Workspace cần nguồn checkout riêng đã được xác minh.
