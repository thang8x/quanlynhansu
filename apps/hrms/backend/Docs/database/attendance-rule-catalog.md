# Attendance reconciliation rule catalog

Read-only snapshot of `dbo.QuyTacDoiSoatCong` in local DEV database `HRMS`. Query completed in 0.119 seconds. No attendance/person rows were read.

Active records: 34 of 34. This table provides rule codes, short names/descriptions, group, severity, close-blocking/auto-process flags, and order.

| Code | Rule | Group | Description | Severity | Blocks close | Auto-process | Order | Active |
|---|---|---|---|---|---:|---:|---:|---:|
| A01 | Thiếu giờ IN | PUNCH | Có OUT nhưng không có IN hợp lệ. | CRITICAL | 1 | 0 | 10 | 1 |
| A02 | Thiếu giờ OUT | PUNCH | Có IN nhưng không có OUT hợp lệ. | CRITICAL | 1 | 0 | 20 | 1 |
| A03 | Không có dữ liệu chấm công | PUNCH | Có phân công làm việc nhưng không có log IN/OUT. | CRITICAL | 1 | 0 | 30 | 1 |
| A04 | Log chấm công trùng | PUNCH | Nhiều log trùng hoặc gần nhau trong ngưỡng lọc trùng. | INFO | 0 | 1 | 40 | 1 |
| A05 | Chấm công ngoài khoảng ca | PUNCH | Log nằm ngoài khoảng thời gian nhận diện ca. | WARNING | 0 | 0 | 50 | 1 |
| A06 | Log không xác định được nhân viên | PUNCH | Mã thiết bị hoặc mã nhân viên không mapping được. | CRITICAL | 1 | 0 | 60 | 1 |
| B01 | Đi muộn | TIME | Giờ IN thực tế sau giờ bắt đầu ca, có xét dung sai. | WARNING | 0 | 0 | 70 | 1 |
| B02 | Về sớm | TIME | Giờ OUT thực tế trước giờ kết thúc ca, có xét dung sai. | WARNING | 0 | 0 | 80 | 1 |
| B03 | Đi muộn và về sớm | TIME | Nhân viên vừa đi muộn vừa về sớm trong cùng ca. | WARNING | 0 | 0 | 90 | 1 |
| B04 | Làm vượt thời gian ca | TIME | Thời gian làm thực tế vượt thời gian phân công. | WARNING | 0 | 0 | 100 | 1 |
| B05 | Không đủ giờ công chuẩn | TIME | Số giờ được tính công thấp hơn số giờ yêu cầu. | WARNING | 1 | 0 | 110 | 1 |
| C01 | Có log nhưng không phân ca | SHIFT | Có dữ liệu chấm công nhưng không có phân công ca phù hợp. | CRITICAL | 1 | 0 | 120 | 1 |
| C02 | Làm khác ca được phân công | SHIFT | Log phù hợp ca khác với ca đã phân công. | WARNING | 1 | 0 | 130 | 1 |
| C03 | Phân công ca chồng lấn | SHIFT | Hai hoặc nhiều ca của nhân viên có khoảng thời gian chồng lấn. | CRITICAL | 1 | 0 | 140 | 1 |
| C04 | Ca qua đêm thiếu dữ liệu | SHIFT | Ca qua ngày nhưng không có đủ log hợp lệ. | CRITICAL | 1 | 0 | 150 | 1 |
| C05 | Nhiều ca trong ngày có giờ chồng lấn | SHIFT | Các ca trong cùng ngày có thời gian giao nhau. | CRITICAL | 1 | 0 | 160 | 1 |
| D01 | Nghỉ phép được duyệt nhưng vẫn có log | LEAVE | Có đơn nghỉ phép đã duyệt nhưng nhân viên vẫn chấm công. | WARNING | 1 | 0 | 170 | 1 |
| D02 | Nghỉ phép chưa được duyệt | LEAVE | Đơn nghỉ phép ảnh hưởng kỳ công đang chờ phê duyệt. | WARNING | 1 | 0 | 180 | 1 |
| D03 | Có log vào ngày nghỉ tuần | LEAVE | Nhân viên có log vào ngày được phân công nghỉ tuần. | WARNING | 0 | 0 | 190 | 1 |
| D04 | Nghỉ phép và phân ca bị xung đột | LEAVE | Thời gian nghỉ phép giao với ca làm việc chưa được xử lý. | CRITICAL | 1 | 0 | 200 | 1 |
| E01 | Có OT thực tế nhưng chưa duyệt | OVERTIME | Có giờ tăng ca phát sinh nhưng chưa được phê duyệt. | WARNING | 1 | 0 | 210 | 1 |
| E02 | OT được duyệt nhưng không có log | OVERTIME | Có OT được duyệt nhưng thiếu bằng chứng làm việc. | WARNING | 1 | 0 | 220 | 1 |
| E03 | OT thực tế vượt thời gian duyệt | OVERTIME | Thời gian OT thực tế vượt thời gian đã được phê duyệt. | WARNING | 1 | 0 | 230 | 1 |
| E04 | OT trùng thời gian công chuẩn | OVERTIME | Khoảng thời gian OT giao với giờ công chuẩn. | CRITICAL | 1 | 0 | 240 | 1 |
| F01 | Có công trước ngày vào làm | EMPLOYEE | Phát sinh công trước ngày nhân viên bắt đầu làm việc. | CRITICAL | 1 | 0 | 250 | 1 |
| F02 | Có công sau ngày nghỉ việc | EMPLOYEE | Phát sinh công sau ngày nghỉ việc có hiệu lực. | CRITICAL | 1 | 0 | 260 | 1 |
| F03 | Sai bộ phận theo ngày hiệu lực | EMPLOYEE | Công được ghi nhận vào bộ phận không đúng hiệu lực điều chuyển. | WARNING | 1 | 0 | 270 | 1 |
| G01 | Tổng công ngày khác công tháng | SUMMARY | Tổng kết quả công ngày không khớp với công tháng. | CRITICAL | 1 | 0 | 280 | 1 |
| G02 | Dữ liệu thay đổi sau khi HOD duyệt | SUMMARY | Dữ liệu nguồn thay đổi khiến phê duyệt cũ không còn hiệu lực. | CRITICAL | 1 | 0 | 290 | 1 |
| G03 | Trùng dữ liệu tổng hợp công kỳ | SUMMARY | Có nhiều bản tổng hợp công không hợp lệ cho cùng nhân viên và kỳ. | CRITICAL | 1 | 0 | 300 | 1 |
| H01 | Làm ngày lễ không có phân công | HOLIDAY | Có log làm việc ngày lễ nhưng không có phân công hợp lệ. | WARNING | 1 | 0 | 310 | 1 |
| H02 | Có phân công làm lễ nhưng thiếu log | HOLIDAY | Nhân viên được phân ca ngày lễ nhưng thiếu log chấm công. | CRITICAL | 1 | 0 | 320 | 1 |
| H03 | Ngày lễ trùng nghỉ tuần chưa xử lý chế độ | HOLIDAY | Ngày lễ trùng ngày nghỉ tuần nhưng chưa xác định chế độ áp dụng. | WARNING | 1 | 0 | 330 | 1 |
| H04 | Giờ làm ngày lễ qua đêm tính sai | HOLIDAY | Giờ làm ngày lễ qua đêm chưa được phân tách hoặc tính đúng. | CRITICAL | 1 | 0 | 340 | 1 |

## Implementation note

These rows are metadata, not executable rule expressions. The table has no threshold/tolerance columns or structured rule parameters. Descriptions refer to values such as duplicate-log windows, lateness tolerance, required hours, effective employment dates, leave approval states, and version invalidation without defining the numeric thresholds, authoritative source mapping, or all exception policy. Do not infer these values from rule names.
