# HRMS Phase 1 test data

`SeedStaffingDemand_Dept06_08_10.sql` creates recurring staffing demand for
departments 06, 08, and 10 using the existing department-prefixed shift rows
(`06A02`, `06M06`, `06N00`, and corresponding `08...` / `10...` codes) in
`CaLamViec`. It verifies each shift's `MaBoPhan` matches its code prefix, and
requires an active shift with `LoaiHinhLamViec='C'`. It does not create or
modify shift rows. Missing or invalid department/shift combinations are
reported and skipped.

Headcount includes active employees with exactly one active job and a current
department assignment. For a six-workdays-per-week rotation, the script
calculates the department's daily target as `floor(headcount * 6 / 7)` to
`ceil(headcount * 6 / 7)`, then distributes those totals as evenly as possible
across that department's valid requested shifts (remainder goes to codes in
ascending order). Recurring weekdays use `ThuTrongTuan=0` for Sunday through
`6` for Saturday. Existing demand rows are preserved; only missing
department/shift/weekday keys are inserted. The script is allowlisted to the
local DEV `HRMS` database and requires an explicit SQLCMD variable:

```powershell
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=0 -i '.\Sql\HRMSTestData\SeedStaffingDemand_Dept06_08_10.sql'
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=1 -i '.\Sql\HRMSTestData\SeedStaffingDemand_Dept06_08_10.sql'
```

Use `Execute=0` to preview the shift checks and all seven weekday demand rows;
the department headcount summary is shown even if a shift is missing.
`Execute=1` inserts only missing rows for valid shifts.

`Phase1_Seed100Employees.sql` creates 100 synthetic employees and one current
department/position assignment for each employee in the local `HRMS` DEV
database. It does not create employment contracts or allowances.

`Phase2_SeedContractsAndAllowances.sql` creates one draft contract for each of
those employees, split evenly between MasterCode types `07001` and `07002`,
and adds all eight catalog allowances (`PC000`–`PC007`) to each contract. It
uses synthetic amounts: base/social-insurance salary 2,250,000 VND, total
income 15,000,000 VND, and 1,593,750 VND per allowance. Thus the eight
allowances sum to `LuongPhuCap` (12,750,000 VND), and
`LuongCoBan + LuongPhuCap = TongThuNhap`; the social-insurance salary is 15%
of total income. `LuongThuViec` equals the base salary. Contracts are drafts
starting today; `07001` ends after 60 days and `07002` after one year.
`0701` and `0702` are stored as five-character keys `07001` and `07002` in
`MasterCode`.

The script is allowlisted to the same local server/database, uses an
application lock and transaction, tags inserted rows with
`HRMS-TEST-CONTRACTS1`, and reports a complete existing dataset rather than
inserting duplicates. Preview before writing:

```powershell
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=0 -i '.\Sql\HRMSTestData\Phase2_SeedContractsAndAllowances.sql'
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=1 -i '.\Sql\HRMSTestData\Phase2_SeedContractsAndAllowances.sql'
```

The script is allowlisted for `DESKTOP-PSCJ6AP\SQLEXPRESS` / `HRMS`, uses an
application lock and transaction, checks existing employee-code ranges, and
tags its rows with `HRMS-PHASE1-100-V1` in `CreatedBy`. Re-running it detects
and reports the existing dataset instead of inserting duplicates. It requires
an explicit SQLCMD variable:

```powershell
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=0 -i '.\Sql\HRMSTestData\Phase1_Seed100Employees.sql'
sqlcmd -S 'DESKTOP-PSCJ6AP\SQLEXPRESS' -d HRMS -E -b -f 65001 -v Execute=1 -i '.\Sql\HRMSTestData\Phase1_Seed100Employees.sql'
```

Use `Execute=0` for preview; `Execute=1` is the write mode.

## Dataset rules

- Employee codes are allocated from the next free six-digit range across
  `NhanVien` and `TiepNhanNhanSu`.
- Every existing position code ending in `01` gets one employee; every code
  ending in `02` gets two. In the current catalog that is 9 and 16 employees,
  respectively.
- The remaining 75 employees use non-`01`/`02` positions. `0000` gets one
  employee; the other 14 positions get five each, with one additional employee
  assigned to each of the first four positions in department/code order.
- Department 08 has no `01`/`02` position codes, so its positions receive five
  employees each and no manager is assigned there.
- Position suffixes are authoritative per the requested rule, even where an
  existing position title does not match that rule (for example, `0901` is
  titled “Nhân viên tạp vụ”, and `1002` is titled “Trưởng phòng kỹ thuật”).
- Names are synthetic. CCCD values start with `TEST-`, email addresses use the
  reserved `example.test` domain, and phone numbers use a zero-only test
  pattern. No bank, tax, or insurance identifiers are generated.
- Employees are active and receive a single current job. Contracts and
  allowances are intentionally omitted pending salary policy.
