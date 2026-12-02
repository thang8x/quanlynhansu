# CODEX TASK --- KIỂM TRA SOURCE VÀ CHUẨN BỊ REFACTOR MONOREPO HRMS HOTEL

> Mục tiêu: kiểm tra toàn bộ source đã được chép vào workspace
> `HrmsHotel`, xác định cấu trúc thực tế, phát hiện thiếu sót/rủi ro và
> lập kế hoạch refactor an toàn.
>
> **Ở giai đoạn này CHỈ ĐƯỢC KIỂM TRA VÀ LẬP BÁO CÁO. KHÔNG tự ý di
> chuyển, đổi tên, xóa hoặc chỉnh sửa source code.**

------------------------------------------------------------------------

## 1. Bối cảnh workspace

Đường dẫn workspace theo thông tin người dùng cung cấp:

``` text
D:\Projects\Hospital\HrmsHotel
```

Ảnh Explorer hiện tại cho thấy các mục ở cấp gốc:

``` text
HrmsHotel/
├── Backend/
├── Database/
├── Docs/
├── Frontend/
├── Tools/
├── AGENT_RESTRUCTURE_HRMS.md
├── AGENT_RESTRUCTURE_REPORT.md
└── README.md
```

Đây chỉ là cấu trúc nhìn thấy ở cấp gốc trong ảnh. Không được suy luận
rằng các thư mục đã đầy đủ hoặc biết chính xác nội dung bên trong. Hãy
kiểm tra trực tiếp toàn bộ workspace.

Mục tiêu dài hạn là quản lý các ứng dụng trong **một Git Repository
(Monorepo)**, nhưng vẫn giữ mỗi ứng dụng độc lập về mã nguồn, nghiệp vụ,
database, cấu hình, build và triển khai.

Không mặc định rằng `HrmsHotel` chỉ có một ứng dụng. Hãy xác định trong
source thực tế có những ứng dụng nào, ví dụ HRMS và Hotel Workspace,
chúng đang nằm ở đâu và có thật sự cùng thuộc workspace này hay không.

------------------------------------------------------------------------

## 2. Quy tắc an toàn bắt buộc

1.  Chỉ đọc, phân tích và lập báo cáo trong giai đoạn này.
2.  Không chạy lệnh có khả năng thay đổi source hoặc Git.
3.  Không chạy `git init`, `git add`, `git commit`, `git reset`,
    `git clean`, `git checkout`, `git mv`, `git rm` hoặc `git push`.
4.  Không xóa hoặc di chuyển bất kỳ thư mục `.git` nào.
5.  Không sửa file cấu hình, solution, project, package manifest, import
    hoặc đường dẫn.
6.  Không cài package, restore dependency hoặc chạy migration database.
7.  Không đọc/ghi nội dung bí mật để đưa vào báo cáo. Chỉ ghi nhận tên
    file cấu hình nhạy cảm và trạng thái cần bảo vệ; tuyệt đối không in
    password, token, connection string có credential, private key hoặc
    API key.
8.  Không tự tạo cấu trúc đích rồi chuyển source vào đó.
9.  Không giả định công nghệ của ứng dụng Hotel Workspace. Phải xác định
    từ file thực tế.
10. Nếu phát hiện rủi ro hoặc thiếu thông tin, ghi rõ thay vì tự sửa.

Nếu cần tạo báo cáo, chỉ tạo các file báo cáo được nêu tại mục 8. Không
chỉnh sửa các file source hiện hữu.

------------------------------------------------------------------------

## 3. Nhiệm vụ A --- Kiểm kê toàn bộ cây thư mục

Kiểm tra đệ quy workspace, bao gồm file ẩn và thư mục ẩn.

Xác định:

-   Cây thư mục cấp 1, cấp 2 và các thư mục quan trọng sâu hơn.
-   Backend project(s), frontend app(s), database scripts, migration,
    tài liệu và công cụ.
-   File solution `.sln`, `.slnx`, `.csproj`, `package.json`, lock
    files, `pyproject.toml`, `requirements.txt`, `pom.xml`,
    `Dockerfile`, `docker-compose` và các manifest tương ứng nếu có.
-   File cấu hình build, run, test, deploy.
-   Các file README và hướng dẫn đang có.
-   Các file trùng tên hoặc có vẻ là bản sao.
-   Các thư mục build/cache/vendor có thể không nên đưa vào Git.

Không liệt kê hàng loạt file generated không cần thiết. Báo cáo theo
nhóm và nêu các file đại diện.

### Cần xác định rõ các ứng dụng

Tạo bảng:

  -----------------------------------------------------------------------
  Ứng dụng    Thư mục     Backend     Frontend    Database    Công nghệ
              hiện tại                                        xác minh
                                                              được
  ----------- ----------- ----------- ----------- ----------- -----------

  -----------------------------------------------------------------------

Nếu chưa xác định được một ứng dụng riêng biệt, ghi `Chưa xác định` và
nêu lý do.

------------------------------------------------------------------------

## 4. Nhiệm vụ B --- Kiểm tra Git và Monorepo

Chỉ thực hiện các lệnh đọc trạng thái, không thay đổi Git.

Kiểm tra:

-   Git root hiện tại.
-   Có `.git` ở workspace root không.
-   Có `.git` lồng bên trong Backend, Frontend, Database, Tools hoặc các
    ứng dụng con không.
-   Có `.gitmodules` không.
-   Có submodule hoặc gitlink không.
-   Remote hiện tại (chỉ hiển thị URL, không hiển thị token nếu URL chứa
    credential).
-   Branch hiện tại và trạng thái working tree.
-   Có file `.gitignore` ở root và ở các ứng dụng con không.

Lưu ý:

-   Không xóa `.git` lồng nhau.
-   Không tự sửa remote.
-   Không tự chuyển Git root.
-   Nếu có nhiều Git repository, lập danh sách đường dẫn và đề xuất
    phương án xử lý sau khi người dùng phê duyệt.

Mục tiêu dài hạn là một Git root tại workspace Monorepo. Tuy nhiên, chỉ
được đề xuất; chưa thực hiện trong nhiệm vụ này.

------------------------------------------------------------------------

## 5. Nhiệm vụ C --- Kiểm tra tính đầy đủ và tính độc lập của source

Đối với từng ứng dụng, kiểm tra:

### Backend

-   Có entry point không?
-   Có project/solution file không?
-   Có cấu hình môi trường mẫu không?
-   Có cấu trúc source, service, repository, API/GraphQL, middleware
    tương ứng không?
-   Có test project không?
-   Có file cấu hình local chứa secret cần loại khỏi Git không?

### Frontend

-   Có `package.json` không?
-   Có lock file tương ứng không?
-   Có source entry point không?
-   Có cấu hình build và môi trường mẫu không?
-   Có thư mục `node_modules` hoặc `dist` không?
-   Có cấu hình API URL hoặc proxy cần cập nhật khi di chuyển không?

### Database

-   Có script tạo database/schema/table không?
-   Có stored procedure, view, function, seed data không?
-   Có migration hoặc script nâng cấp không?
-   Có backup hoặc file database nhị phân không?
-   Có tài liệu thứ tự chạy script không?

### Docs và Tools

-   Tài liệu có trỏ tới đường dẫn cũ không?
-   Script công cụ có hard-code đường dẫn tuyệt đối không?
-   Tool có phụ thuộc vào thư mục hiện tại không?

Không kết luận source thiếu chỉ vì không thấy một file theo một quy ước
phổ biến. Phải dựa trên công nghệ và cấu trúc thực tế.

------------------------------------------------------------------------

## 6. Nhiệm vụ D --- Phát hiện phụ thuộc đường dẫn có thể bị ảnh hưởng

Tìm và ghi nhận các tham chiếu có thể hỏng khi chuyển thư mục:

-   Project references trong `.csproj` và solution.
-   Relative path trong script PowerShell, batch, shell.
-   Alias/import path trong frontend.
-   Đường dẫn database scripts trong backend.
-   Đường dẫn file trong Docker/compose.
-   Đường dẫn cấu hình CI/CD.
-   Tài liệu hướng dẫn chạy dự án.
-   Các file cấu hình có tham chiếu thư mục hiện tại.

Không thay thế hoặc sửa các đường dẫn trong giai đoạn kiểm kê.

------------------------------------------------------------------------

## 7. Nhiệm vụ E --- Đề xuất cấu trúc Monorepo đích

Sau khi hiểu source thực tế, đề xuất cấu trúc đích phù hợp. Có thể tham
khảo:

``` text
HrmsHotel/
├── apps/
│   ├── hrms/
│   │   ├── backend/
│   │   ├── frontend/
│   │   ├── database/
│   │   ├── docs/
│   │   └── README.md
│   │
│   └── hotel-workspace/
│       ├── backend/
│       ├── frontend/
│       ├── database/
│       ├── docs/
│       └── README.md
│
├── shared/
│   ├── docs/
│   └── contracts/
│
├── tools/
├── .github/
│   └── workflows/
├── .gitignore
├── AGENTS.md
└── README.md
```

Đây là cấu trúc tham khảo, không phải yêu cầu bắt buộc phải áp dụng y
nguyên.

Nguyên tắc:

-   Chỉ tạo `apps/hrms` nếu xác định được source HRMS.
-   Chỉ tạo `apps/hotel-workspace` nếu xác định được ứng dụng Hotel
    Workspace riêng biệt.
-   Nếu Backend/Frontend hiện tại thuộc cùng một ứng dụng, phải giữ
    chúng trong cùng phạm vi ứng dụng.
-   Không chia thư mục chỉ theo suy đoán.
-   Không trộn database của các ứng dụng.
-   Chỉ đưa code vào `shared` khi có bằng chứng chúng thực sự dùng chung
    và có thể tách độc lập.
-   Giữ nguyên công nghệ, business logic và cách triển khai hiện hữu.

Tạo bảng ánh xạ:

  --------------------------------------------------------------------------
  Đường dẫn hiện Đường dẫn đề   Lý do          Tham chiếu cần Rủi ro
  tại            xuất                          cập nhật       
  -------------- -------------- -------------- -------------- --------------

  --------------------------------------------------------------------------

Mỗi thư mục/file quan trọng phải có phương án rõ ràng: giữ nguyên, di
chuyển, gom nhóm, hay cần người dùng quyết định.

------------------------------------------------------------------------

## 8. Đầu ra bắt buộc

Tạo thư mục báo cáo `Docs/Refactor/` nếu chưa tồn tại. Chỉ tạo các file
báo cáo sau, không sửa source:

### 8.1 `Docs/Refactor/01_CURRENT_STRUCTURE.md`

Bao gồm: - Cây thư mục thực tế. - Danh sách ứng dụng được xác minh. -
Công nghệ từng ứng dụng. - Danh sách project và entry point. - Database
và tài liệu hiện có. - Git repository hiện có.

### 8.2 `Docs/Refactor/02_SOURCE_AUDIT.md`

Bao gồm: - Thành phần đã tìm thấy. - Thành phần có vẻ thiếu, kèm bằng
chứng. - File/thư mục trùng hoặc có nguy cơ là bản sao. -
Secret/configuration cần bảo vệ (chỉ nêu tên file, không nêu giá trị). -
Build/test/deploy hiện có. - Các vấn đề cần người dùng xác nhận.

### 8.3 `Docs/Refactor/03_MIGRATION_PLAN.md`

Bao gồm: - Cấu trúc Monorepo đích đề xuất. - Bảng ánh xạ đường dẫn cũ và
mới. - Danh sách tham chiếu phải cập nhật. - Thứ tự di chuyển. - Rủi ro
và phương án rollback. - Các bước kiểm tra sau mỗi nhóm thay đổi. - Các
thao tác cần phê duyệt rõ ràng.

### 8.4 `Docs/Refactor/04_CODEX_EXECUTION_CHECKLIST.md`

Tạo checklist cho giai đoạn thực thi sau này, chia thành: 1. Chuẩn bị và
backup. 2. Chuẩn hóa Git root. 3. Di chuyển từng ứng dụng. 4. Cập nhật
path/configuration. 5. Build/test từng ứng dụng. 6. Kiểm tra database.
7. Kiểm tra Git diff. 8. Hoàn tất và báo cáo.

------------------------------------------------------------------------

## 9. Tiêu chí nghiệm thu giai đoạn kiểm kê

Chỉ xem giai đoạn này hoàn thành khi:

-   Đã kiểm tra toàn bộ thư mục quan trọng trong workspace.
-   Xác định được Git root và mọi Git repository lồng nhau (nếu có).
-   Xác định được các ứng dụng thực tế, không suy đoán.
-   Có inventory backend/frontend/database/docs/tools.
-   Có bảng mapping cũ → mới.
-   Có danh sách path/configuration cần cập nhật.
-   Có đánh giá rủi ro và rollback.
-   Không có source code hoặc cấu hình hiện hữu bị thay đổi.

------------------------------------------------------------------------

## 10. Báo cáo kết thúc cho người dùng

Sau khi hoàn tất, trả lời ngắn gọn:

1.  Workspace hiện tại có những ứng dụng nào?
2.  Cấu trúc hiện tại đã hợp lý chưa?
3.  Có bao nhiêu Git root/repository?
4.  Có thiếu source hoặc cấu hình quan trọng nào không?
5.  Cấu trúc Monorepo đề xuất là gì?
6.  Có bao nhiêu file/đường dẫn cần di chuyển hoặc cập nhật?
7.  Những rủi ro nào cần giải quyết trước?
8.  Chờ người dùng phê duyệt trước khi thực hiện migration.

**Không tự chuyển sang giai đoạn refactor trong cùng lượt chạy này.**
