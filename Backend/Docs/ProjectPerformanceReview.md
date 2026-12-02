# Rà soát hiệu năng và khả năng mở rộng API

Ngày rà soát: 02/11/2026. Các sửa đổi đã nằm trong source của workspace; chưa triển khai ứng dụng, chạy migration hay thêm index vào database nghiệp vụ.

## 1. Phạm vi và kết luận

Đã quét tĩnh các nhóm Controllers, Services, Repositories, Common, Constants, Infrastructure, Workers, DTO và SQL; đọc sâu các đường xử lý dùng chung, xếp ca, nghỉ phép, nhập chấm công, xác thực và xuất báo cáo. Khoảng 470 file C#/SQL trong các nhóm này. Đây không phải cam kết đã đọc thủ công mọi dòng hoặc kiểm chứng mọi nghiệp vụ trên dữ liệu production.

Project là backend API. Phần “render” được đánh giá ở sinh PDF, XML Excel và dữ liệu phản hồi; không có frontend để đo số lần render component. Không chạy song song các lệnh dùng cùng connection/transaction của Unit of Work.

Các điểm nghẽn đã sửa gồm đọc lại SQL nhúng, reflection trên từng ô dữ liệu, quét lịch lặp trong planner, ghi từng ngày hành chính, hai lượt gọi lấy lịch sử nghỉ phép và dựng toàn bộ cây XML Excel. API công khai, quyền truy cập, phân trang, thứ tự kết quả và cách tính nghỉ phép theo `TuNgay` được giữ. Hai kiểm tra số dòng ghi đã được khôi phục để rollback khi cập nhật thiếu. Chi tiết exception GraphQL chỉ bật ở Development.

Vẫn có vấn đề chức năng cần quyết định riêng ở refresh token, import chấm công cũ và đổi ca; xem mục 5. Không thể kết luận toàn bộ hệ thống đã sẵn sàng production chỉ từ kết quả benchmark.

## 2. Các tối ưu đã thực hiện

| Ưu tiên | Vấn đề | Thay đổi trong code | Tác động và giới hạn |
| --- | --- | --- | --- |
| P1 | Đọc stream SQL nhúng mỗi lần gọi repository | `Common/LoadQuery.cs`: cache chuỗi SQL bằng `ConcurrentDictionary`, khóa theo tên resource | Sau warm-up không đọc lại stream. Không cache dữ liệu nhân viên, connection hay parameter. Resource không tồn tại vẫn báo lỗi. |
| P1 | Mapper dùng reflection gán property trên từng ô | `Repositories/DataReaderExtensions.cs`: cache setter biên dịch theo DTO, ánh xạ ordinal theo từng result set | Giảm reflection và cấp phát; giữ chuyển kiểu, so tên không phân biệt hoa/thường, giá trị mặc định khi SQL NULL. |
| P1 | Tạo lịch hành chính gọi INSERT cho từng ngày | `Repositories/XepCa/XepCaAdministrativeMonthData.cs`, `Sql/XepCa/XepCa_AssignAdministrativeMonthBatch.sql`: một payload JSON và INSERT theo tập hợp | Với 220 dòng hợp lệ: 4 SELECT + 220 lần ghi thành 4 SELECT + 1 lần ghi. Giữ transaction, sequence hiện có, lỗi từng ứng viên và thứ tự trả về. Kiểm tra đủ ID/nhân viên/ngày trước commit. |
| P1 | Planner lọc toàn bộ lịch cho từng nhân viên/ngày | `Common/AdministrativeMonthPlanner.cs`: lookup theo nhân viên, tập ngày đã có lịch, tính ngày lễ một lần, chọn ca theo bộ phận một lần | Kết quả đã so sánh với snapshot trước tối ưu, bao gồm ca qua đêm, lịch hủy/trùng, thứ tự ưu tiên. |
| P2 | Xếp ca xoay lặp việc đếm nhân sự và tìm rule | `Services/XepCa/WeeklyRotationPlanner.cs`, `XepCaRotationServices.cs`: đếm trước theo ngày/bộ phận/ca, lookup nhu cầu/rule, HashSet nhân viên | Giảm quét lồng nhau; giữ thuật toán ghép và quy tắc chọn ca. Vòng sửa nghiệm vẫn cần đo khi có bộ dữ liệu lớn. |
| P1 | Lịch sử nghỉ phép gọi count và page riêng; MONTH/YEAR trên cột | `Repositories/NhanVienNghiPhep/NhanVienNghiPhepQueryData.cs`, SQL History/HistoryCount: một command, hai result set; lọc `TuNgay >= đầu tháng AND TuNgay < đầu tháng kế tiếp` | Hai lượt gọi DB thành một. Trang rỗng vẫn giữ tổng số. Cần execution plan thực tế để xác nhận index seek, đặc biệt chuyển kiểu datetime/datetime2. |
| P1 | Excel giữ toàn bộ cây XML khoảng 20 ô/dòng | `Services/DiMuonVeSom/DiMuonVeSomExcelWriter.cs`: `XStreamingElement` sinh từng dòng vào ZIP, cache tên cột, tránh sao chép chuỗi XML hợp lệ | XML từng phần của workbook thường và workbook rỗng trùng với baseline. Danh sách đầu vào và file byte[] cuối vẫn ở RAM. |
| P2 | PDF tính lại tổng, filter/header text trên từng trang | `Services/DiMuonVeSom/DiMuonVeSomPdfWriter.cs`: chuẩn bị tổng, nội dung cố định, wrap header/filter và brush một lần | Đã chạy kiểm thử PDF nhiều trang/rỗng và render kiểm tra trang đầu. PDFsharp vẫn giữ document trong bộ nhớ. |
| P2 | Preview nhập công sao chép cả file chỉ để tính hash | `Services/DongBoChamCong/AttendancePreviewService.cs`: SHA256 trên buffer hiện có | Bỏ một bản sao kích thước file. Không thay đổi hash hoặc luồng đọc file. |
| P2 | Cấp phát mảng format ngày trên từng dòng import | `Services/DongBoChamCong/AttendanceNormalizer.cs`: mảng format dùng chung | Giữ tập format và cách parse hiện tại. |
| P2 | Chuyển DateTime thành string rồi parse DateOnly | `Controllers/XepCa/XepCaQueries.cs`: dùng `DateOnly.FromDateTime` | Bỏ cấp phát/parse, tránh phụ thuộc định dạng hiển thị. |
| P2 | Đăng ký controller lặp, biến và khối lệnh không dùng | `Program.cs`, AccountServices, JwtTokenService, dịch vụ nghỉ phép | Bỏ công việc thừa, nhánh sau return và phép lấy claim trùng. |
| P1 | Có thể commit khi thao tác ghi thiếu dòng | `Services/XepCa/XepCaLeaveServices.cs`, `Services/HopDongLaoDong/HopDongLaoDongServices.cs` | Yêu cầu đúng số dòng cập nhật lịch nghỉ và số phụ cấp đã tạo; sai thì rollback theo Unit of Work. |

Batch hành chính dùng `OPENJSON` và `dbo.XepCa_PhanCongCaSequence` giống hệ sinh thái SQL hiện có; không tạo sequence/index khi startup. Cần schema tương thích và kiểm thử staging nếu bảng thực tế có trigger với giả định chỉ một dòng mỗi INSERT. Cấp phát sequence có thể có khoảng trống khi rollback, như đặc tính sequence hiện tại.

## 3. Hardcode và coding convention

Đã gom các giá trị kỹ thuật lặp lại vào nhóm constants có phạm vi rõ:

| File trong `Constants/` | Nội dung |
| --- | --- |
| `DatabaseDefaults.cs` | Khóa cấu hình timeout, giá trị mặc định và giới hạn 2.100 parameter SQL Server |
| `PagingConstants.cs` | Trang đầu, kích thước mặc định và giới hạn trang hiện tại |
| `ReportConstants.cs` | MIME type, mã lỗi export/font, khóa cấu hình và giới hạn export |
| `AuthenticationConstants.cs` | Tên claim, TTL refresh token và kích thước token ngẫu nhiên |
| `ApplicationDefaults.cs` | Tên policy, khóa cấu hình CORS và origin mặc định hiện có |
| `XepCaConstants.cs` | Mã trạng thái/nguồn, kích thước mã, giờ chuẩn và hệ số dùng trong planner |
| `SqlErrorNumbers.cs` | Mã lỗi duplicate, tham chiếu, nghiệp vụ và transient; một hàm phân loại cho worker |
| `HopDongLaoDongConstants.cs`, `LichHanhChinhConstants.cs` | Kích thước batch phụ cấp tính từ số parameter và thông báo ghi lịch không đủ |

Giá trị mặc định giữ nguyên. CORS cho phép override bằng `Cors:AllowedOrigins`; khi không cấu hình vẫn dùng hai origin localhost trước đây. Timeout và giới hạn export tiếp tục đọc cấu hình. Không chuyển secret/password/JWT key thành constants.

Đã áp dụng mã lỗi SQL chung ở các service danh mục, nhân viên, tuyển dụng, hợp đồng và xếp ca; không đổi giá trị số. Giữ `.editorconfig` của project: indent 4 spaces, CRLF, namespace file-scoped, interface tiền tố I. Chỉ format các file tối ưu để hạn chế diff không liên quan.

Quy tắc mở rộng đề xuất:

- Tên public GraphQL/REST và DTO đã công bố là contract; không đổi tên hàng loạt chỉ để đồng nhất. Code nội bộ mới dùng tên rõ nghĩa, async có hậu tố Async, lỗi dùng nhóm ErrorMessagesCode/Constants hiện có.
- Giá trị kỹ thuật bất biến dùng constants theo module; giá trị thay đổi theo môi trường/khách hàng dùng Options/config được validate lúc khởi động. Không gom tất cả vào một class Constants lớn.
- Không dùng `Task.WhenAll` cho SQL trên cùng transaction. Mỗi thao tác ghi nhiều bước cần kiểm tra affected rows, commit/rollback cùng Unit of Work.
- Tránh format toàn repository hoặc sửa nullability công khai tự động. Các cảnh báo nullable hiện hữu cần đối chiếu schema và API trước khi sửa để không vô tình đổi GraphQL.

Chưa loại bỏ mọi literal: kích thước bố cục PDF, chỉ số cột XML và một số rule nghiệp vụ cũ vẫn còn tại chỗ. Việc chuyển hết số thành constants không tự tạo lợi ích hiệu năng và có thể che khuất ý nghĩa biểu thức.

## 4. Đo và kiểm chứng

Microbenchmark chạy tại máy phát triển, cùng tiến trình .NET với baseline được chụp trước chỉnh sửa trong `Tests/PerformanceReviewChecks/Baselines/`. Có warm-up; số đo bên dưới là tổng thời gian các lượt ghi trong `benchmarks.json`, không phải p95 API. Đây là số đo một lần chạy, có nhiễu từ máy, JIT và các tiến trình khác; không phải mức tăng tốc cam kết cho production.

| Tác vụ | Lượt | Trước (ms) | Sau (ms) | Cấp phát trước → sau (byte) |
| --- | ---: | ---: | ---: | ---: |
| Nạp SQL nhúng đã warm-up | 10.000 | 30,40 | 0,37 | 45.360.040 → 40 |
| Map 20.000 dòng | 3 | 120,97 | 105,99 | 18.861.136 → 14.538.592 |
| Planner 400 nhân viên / 6.000 lịch | 3 | 429,54 | 59,55 | 22.122.424 → 17.430.184 |
| Excel 10.000 dòng / 200.000 ô | 1 | 921,36 | 402,57 | 140.613.480 → 108.762.704 |

Cấp phát đo bằng `GC.GetAllocatedBytesForCurrentThread`, không phải peak working set/RSS. Excel giảm khoảng 23% cấp phát trong ca đo này; chưa phải export streaming xuyên suốt HTTP. SQL cache giữ một bản chuỗi trên mỗi resource sử dụng trong vòng đời process.

Kiểm chứng đã thực hiện:

- Rebuild toàn bộ ứng dụng thành công: 0 lỗi, còn 21 cảnh báo nullable/DTO/draft hiện hữu. Chưa coi project warning-free.
- 16 project kiểm thử build được; 25 lượt chạy hồi quy: 24 đạt, 1 không đạt ở `XepCaChecks/default`, phần đổi ca. Giữ lỗi này hiển thị; không sửa test để che thay đổi rule hiện có.
- 55 kiểm tra trong bộ PerformanceReviewChecks đạt: SQL cache đồng thời, mapper sync/async/NULL/chuyển kiểu/ordinal, kết quả planner và XML package Excel đối chiếu baseline.
- 10 kiểm tra SQL fixture đạt trên SQL Server: batch 220 dòng, ID/thứ tự/metadata, rollback duplicate; kỳ tháng nhuận/cuối tháng/cuối năm/năm 9999, bộ lọc và trang rỗng. Chỉ ghi bảng tạm và sequence test trong tempdb, có dọn dẹp; không ghi dữ liệu nghiệp vụ.
- Các lượt kiểm thử report bao gồm quyền truy cập HTTP/GraphQL, filter, MIME, PDF nhiều trang/rỗng, Excel. Đã render PDF tối ưu và kiểm tra chữ tiếng Việt, bảng, header/footer trang 1/5.
- `git diff --check` không có lỗi whitespace; Git có cảnh báo chuẩn hóa LF/CRLF ở một số file đã thay đổi từ trước.

Lệnh tái hiện từ root project:

```powershell
# Toàn bộ 16 suite, 25 lượt; xuất results.json và log dưới bin/ProjectReviewChecks
powershell -NoProfile -ExecutionPolicy Bypass -File Tests/RunReviewChecks.ps1

# Chạy riêng một case khi cần chẩn đoán
powershell -NoProfile -ExecutionPolicy Bypass -File Tests/RunReviewChecks.ps1 -Suite XepCaChecks -TestCase default

# Đối chiếu baseline và đo; ghi bin/ProjectReviewVerify/benchmarks.json
dotnet run --project Tests/PerformanceReviewChecks/PerformanceReviewChecks.csproj

# Cần connection SQL và quyền tạo fixture/sequence test trong tempdb
dotnet run --project Tests/PerformanceReviewChecks/PerformanceReviewChecks.csproj -- --sql
```

Runner trả exit code khác 0 khi còn case lỗi. Lỗi unhandled exception có thể khiến process chờ crash dialog trên Windows; runner chặn tối đa 45 giây và ghi FAIL nếu error log xác nhận crash. Timeout không có crash log được giữ là TIMEOUT. Một lượt chạy riêng giữ kết quả các suite trước trong results.json; cần chạy toàn bộ để có lần xác nhận cùng thời điểm.

## 5. Các phát hiện còn mở

### P1 — Refresh token không đồng nhất claims

`Services/JwtTokenService.cs` tạo jwtId và trả ra để lưu nhưng không đưa `jti` vào claims. `Services/Account/AccountServices.cs` lại so khớp `jti` từ access token với DB; token phát ra có thể không refresh được. Hàm refresh đọc `RoleId` trong khi hàm phát token dùng `ClaimTypes.Role`, sau đó `Int32.Parse` giá trị có thể null; thông tin `MaBoPhan` cũng không được truyền khi phát lại token.

Hướng sửa: đồng nhất claim phát/đọc, giữ đầy đủ danh tính/bộ phận, kiểm tra token rotation/reuse và transaction bằng kiểm thử login → expiry → refresh. Cần tính đến token đang lưu hành; chưa thay contract xác thực trong đợt tối ưu này.

### P1 — Nhập chấm công cũ bỏ qua khởi tạo batch

Trong `Services/DongBoChamCong/AttendanceSyncService.cs`, đường ImportAsync đang comment kiểm tra Enabled, ValidateSchema và khối tạo batch/staging. Sau đó vẫn xử lý chunk với batch chưa có ID được tạo, có nguy cơ lỗi FK hoặc mất liên kết audit tùy schema.

Hướng sửa: xác nhận đường import nào đang sử dụng và schema đã deploy; khôi phục tạo batch/transaction nhất quán trước khi tiếp nhận chunk. Worker/v2 chưa thấy được đăng ký trong Program; không tự kích hoạt vì có thể tạo thêm consumer hoặc làm chạy nghiệp vụ nền chưa được cấu hình.

### P1 — Rule đổi ca và kiểm thử đang mâu thuẫn

`Services/XepCa/XepCaSwapValidation.cs` kiểm tra `dates.Count > DoiCaConstants.MinimumWorkDays` (giá trị 6), trong khi tên constant và `Tests/XepCaChecks/SwapSpecChecks.cs` kiểm tra tối thiểu 6 ngày. Fixture đổi cùng ngày có 7 ngày làm nên bị từ chối ngay ở bước này, khiến case GraphQL cuối của XepCaChecks/default thất bại.

Ngoài ra `Services/XepCa/XepCaSwapServices.cs` comment cả hai lệnh ValidateSwapOverlap; `ValidateSwapStaffing` có nhánh `!NgayApDung.HasValue` gán trực tiếp demand theo ngày, khác với ý nghĩa fallback hàng tuần. Đây là các điểm cần chốt lại rule và test riêng. Chưa đảo điều kiện hay bật lại các guard này vì sẽ đổi hành vi nghiệp vụ hiện tại. Kết quả 24/25 không có nghĩa các kiểm tra đổi ca phía sau case đầu đã chạy hết.

### P1 — Có secret trong file cấu hình được Git theo dõi

`appsettings.json` có mật khẩu connection và JWT key trực tiếp; appsettings.json cùng appsettings.Development.json đang được theo dõi bởi Git. Báo cáo không sao chép giá trị. Dùng biến môi trường/secret store với `ConnectionStrings__AzureConnection`, `Jwt__Key`; nếu repo đã được chia sẻ cần thay secret và xử lý lịch sử theo quy trình triển khai. Không thay hoặc xóa secret tại máy khi chưa có cấu hình thay thế để tránh làm dừng môi trường hiện tại.

### P2 — Biên ngày truy vấn lịch chưa thống nhất

`Sql/XepCa/XepCa_GetPhanCongCa.sql` hiện dùng BETWEEN bao gồm ngày cuối. `GetPhanCongCaTheoTuanAsync` truyền ngày đầu + 7, `GetPhanCongCaTheoThangAsync` truyền ngày đầu tháng sau; do đó có thể lấy thêm một ngày. Hàm truy vấn trực tiếp còn từ chối hai ngày đầu/cuối bằng nhau. Giữ phiên bản contract đang có; cần chọn cùng một quy ước inclusive/exclusive ở API, helper và SQL, kèm test qua tháng/năm.

### P2 — Cancellation, API danh sách và bộ nhớ export

`IDbHelper`/`DbHelper` cũ chưa truyền CancellationToken xuyên suốt đến Open/Execute/Read. Client hủy request có thể để SQL tiếp tục chạy. Module báo cáo mới có truyền token; nên thêm overload tương thích rồi chuyển dần từng repository.

Một số API nhân viên/tuyển dụng vẫn trả toàn danh sách; một số truy vấn tiếp nhận/import dùng SELECT *. Payload lớn làm tăng RAM, serialization và chi phí phía UI. Thêm endpoint/page version mới, chọn cột cụ thể và giới hạn truy vấn sau khi kiểm kê client, thay vì âm thầm cắt kết quả của API cũ.

`AttendancePartitionPolicy.Contains` lọc/cấp phát tập boundary và tính min/max trên mỗi dòng; có thể chuẩn bị range một lần cho mỗi batch. Export PDF/Excel vẫn giữ dữ liệu và byte[] file, nên export rất lớn cần job nền/file tạm/object storage và tải bằng stream. Không tăng MaxExportRows chỉ vì đã tối ưu worksheet.

### P2 — SQL view, index và chi phí ghi

VwDiMuonVeSom hiện ưu tiên nhánh IN_LATE trước ABNORMAL; bản ghi vừa muộn vừa sớm có thể vẫn mang nhãn IN_LATE. Điều kiện AND/OR trong view cần test bảng chân trị. API/report giữ nguyên kết quả view; chưa ALTER view trong database.

Chưa có bằng chứng execution plan/IO ở production để khẳng định index thiếu hoặc tạo index tự động. Nên kiểm tra kế hoạch thực thi, cardinality, index trùng, khóa/partition và thống kê trước khi thiết kế index cho bộ lọc bộ phận/nhân viên/TuNgay hoặc NgayLamViec. `%tên%` không tự trở thành seek chỉ nhờ thêm index thông thường. Mỗi index mới làm tăng chi phí import và ghi lịch.

Một số DTO lịch sử có DateTime không nullable trong khi SQL có thể NULL; mapper hiện giữ DateTime.MinValue như trước. Thay bằng nullable cần đánh giá GraphQL schema và client trước.

## 6. Chiến lược mở rộng tiếp theo

1. **Đo trên staging có dữ liệu tương đương:** ghi p50/p95/p99 và số command/request cho lịch tháng, import và export; đo logical reads, CPU, thời gian chờ/lock, pool connection và peak RAM. Lấy actual plan/Query Store cho các query chậm. Không suy rộng microbenchmark thành tải đồng thời toàn hệ thống.
2. **Ưu tiên DB roundtrip và bộ lọc:** áp dụng pattern batch đã có cho đường ghi phù hợp, giới hạn batch theo payload; review index dựa trên truy vấn thật và chi phí ghi. Đặt giới hạn khoảng ngày và phân trang trong contract mới.
3. **Bảo vệ tài nguyên request:** truyền CancellationToken xuống DB, đo và giới hạn concurrency export/import theo bộ nhớ/CPU. Trả job ID cho tác vụ dài; lưu trạng thái bền vững, file có TTL và tải bằng stream.
4. **Mở rộng worker an toàn:** xác nhận đăng ký/config, lease hoặc khóa nhận việc ở database, idempotency key, checkpoint và retry có giới hạn. Chỉ tăng số worker khi chứng minh không xử lý một batch hai lần hoặc tranh chấp khóa quá mức.
5. **Giữ convention bằng kiểm tra tự động:** build + runner trong CI, format check các file thay đổi, kiểm tra schema GraphQL và SQL fixture ở staging. Tách baseline benchmark khỏi assembly ứng dụng; kết quả benchmark chỉ dùng phát hiện xu hướng, không làm ngưỡng thời gian cứng trên máy CI dùng chung.

Ưu tiên xử lý các phát hiện P1 về xác thực/import/đổi ca trước khi triển khai rộng. Những thay đổi hiệu năng đã làm có thể review độc lập theo các file tại mục 2; mọi triển khai vẫn cần xác nhận schema/trigger thực tế và chạy lại các luồng nghiệp vụ còn đang mâu thuẫn.
