# 04 — Checklist giai đoạn thực thi

Các mục bên dưới chỉ thực hiện sau khi kế hoạch được phê duyệt.

## 1. Chuẩn bị và backup

- [ ] Xác nhận mapping và các thay đổi có trước. Ghi HEAD, nhánh, remote, refs và Git status.
- [ ] Tạo điểm khôi phục được duyệt, sao lưu riêng dữ liệu local và kiểm tra phục hồi.
- [ ] Ghi baseline build/test và lỗi có sẵn.

## 2. Chuẩn hóa Git root

- [ ] Đối chiếu Git root từ workspace và cả hai cây ứng dụng.
- [ ] Xác minh lại .git con, .gitmodules và gitlink. Áp dụng phương án đã phê duyệt.
- [ ] Kiểm tra ignore và áp dụng chính sách artifacts tracked đã duyệt.

## 3. Di chuyển từng ứng dụng

- [ ] Xác minh đích chưa tồn tại trước khi chuyển.
- [ ] Di chuyển Backend và Frontend theo nhóm riêng. Kiểm tra rename và inventory sau từng nhóm.
- [ ] Đối chiếu SQL, cấu hình local, tài liệu, fixtures và dữ liệu runtime với bản lưu.

## 4. Cập nhật path và cấu hình

- [ ] Đối chiếu solution/project, SQL copy/publish, test reference, PowerShell, alias và README.
- [ ] Kiểm tra Docker context, gói deploy và biến môi trường.
- [ ] Duyệt trigger và nơi deploy trước khi đưa workflow vào Git root.

## 5. Build và test từng ứng dụng

- [ ] Restore/build Backend, chạy console checks phù hợp và so với baseline.
- [ ] Dùng npm lockfile, chạy build/Vitest Frontend rồi so với baseline.
- [ ] Kiểm tra hai gói deploy độc lập trong môi trường đã duyệt.

## 6. Kiểm tra database

- [ ] Đối chiếu SQL runtime, migration, rollback, seed và thứ tự triển khai.
- [ ] Xác nhận baseline SQL Server và tính tách biệt dữ liệu.
- [ ] Chỉ chạy integration SQL trên database cô lập được phê duyệt.

## 7. Kiểm tra Git diff

- [ ] Review status, diff --stat, diff --check và rename.
- [ ] Đối chiếu tệp mất ngoài dự kiến và rà tên tệp nhạy cảm.
- [ ] Xác nhận remote, lịch sử và các refs dự kiến.

## 8. Hoàn tất và báo cáo

- [ ] Ghi kết quả, lỗi còn lại và cách rollback từng nhóm.
- [ ] Bàn giao diff và kết quả build/test. Chờ chỉ thị riêng trước commit, push hoặc deploy.

## Nhật ký thực thi sau phê duyệt — 02/12/2026

- Git root giữ tại HrmsHotel, nhánh develop, HEAD 04d9e0b7679d90d879d22cf79af09b92551e8c8e. Đã tạo và xác minh bundle đầy đủ trong thư mục tạm, tên `hrms-pre-refactor-3ff1df50-61d0-4563-9bd0-d23bcfd34275.bundle`.
- Đã chuyển 858 tệp Backend và 548 tệp Frontend. Hai tệp ignore dự án được sao chép để các vị trí cũ tiếp tục áp dụng quy tắc local. Hash sau khi di chuyển khớp trước khi cập nhật bốn tài liệu Backend. Source và workflow giữ nguyên nội dung.
- Hai thư mục .git con, cấu hình máy, dữ liệu runtime, cache, artifacts và prototype chưa được chọn đều giữ tại chỗ. Workflow Azure đi cùng cây Frontend, nằm ngoài thư mục workflow ở Git root.
- Đã cập nhật README, thêm ignore rule ở root và sửa bốn tham chiếu tài liệu Backend. Cần cung cấp cấu hình môi trường khi chạy từ đường dẫn mới theo README.
- Backend build trước và sau đều có 20 cảnh báo, 0 lỗi. CommonChecks qua cả 14 kiểm tra ở hai vị trí. Assembly trước và sau cùng có 284 tài nguyên SQL nhúng.
- Frontend build qua trước và sau. Vitest cho cùng kết quả với baseline, 118/120 tệp qua và 915/916 test đã thu thập qua. Hai lỗi là suite thiếu sessionStorage và assertion trong useAttendanceSyncMock.test.ts. npm ci offline thiếu gói trong cache. Lượt kiểm tra sau di chuyển dùng bản sao dependencies cục bộ đã có. Lockfile giữ nguyên.
- Docker chỉ kiểm tra context tĩnh vì Docker CLI không có trong môi trường. Chưa kiểm tra chạy ứng dụng với cấu hình runtime hoặc dịch vụ tích hợp.
- Không chạy database, deploy, commit hoặc push. Index giữ nguyên. Git status sẽ thể hiện đường dẫn cũ đã bỏ và đường dẫn mới chưa stage cho tới khi người dùng review và stage.
- Hai manifest rollback nằm trong thư mục tạm. Backend dùng `hrms-move-backend-fa6c2210-daab-46f1-872f-d36ce0307f92.csv` và Frontend dùng `hrms-move-frontend-095a679a-8523-4b26-9bbe-c452ab5ec070.csv`. Mỗi dòng ghi From, To, Copy và hash gốc. Khi cần rollback, đối chiếu manifest, khôi phục bốn tài liệu từ baseline rồi đảo các move theo thứ tự ngược, giữ nguyên các thư mục local. Giữ bundle và manifest ngoài thư mục tạm nếu cần lưu dài hạn.
