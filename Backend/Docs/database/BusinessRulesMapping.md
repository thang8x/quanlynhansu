# Attendance reconciliation: business-rule mapping

## Scope and evidence

Mapping is based on the verified local DEV `HRMS` catalog, the 34 active rows in `dbo.QuyTacDoiSoatCong`, existing SQL writers, and `HRMS_DoiSoat_ChotCong_BusinessLogic_Continuation.md`. No attendance/person rows were read. “PARTIAL” means a read-only preview exists but the rule is not persisted as a reconciliation run/issue and is not close-gating.

| Rule | Verified source / fields | Join or effective-date basis | Result |
|---|---|---|---|
| A01 | `PhanCongCa` employee/assignment interval; `DuLieuChamCongGoc.ThoiGianQuet`, employee/device mapping and `LoaiSuKien` | Employee + event timestamp against assignment interval; includes overnight | BLOCKED_SOURCE: approved punch matching and sync cutoff are not established |
| A02 | Same as A01 | Same as A01 | BLOCKED_SOURCE: approved punch matching and sync cutoff are not established |
| A03 | `PhanCongCa`; raw punches; `NhanVienNghiPhep` | Employee + assignment interval + approved leave interval | BLOCKED_SOURCE: punch matching and authoritative leave states are not confirmed |
| A04 | `DuLieuChamCongGoc` including timestamp and event fields | Same employee/event kind within configured time window | NEEDS_POLICY_APPROVAL: DEV proposal is 60 seconds; event-kind semantics and production approval are outstanding |
| A05 | `DuLieuChamCongGoc`; `PhanCongCa` | Raw event against all eligible shift windows | NEEDS_POLICY_APPROVAL/BLOCKED_SOURCE: matching windows and exceptions are unapproved |
| A06 | `DuLieuChamCongGoc.MaNguoiDungMay`, `MaThietBi`, `MaNhanVien` | Effective device/person mapping | BLOCKED_SOURCE: mapping table, key, and effective dates not verified |
| B01 | `BangChamCongNgay.GioVaoThucTe`, `ThoiGianBatDauCa` | Per employee/day/shift | NEEDS_POLICY_APPROVAL: `LateGraceMinutes` is NULL |
| B02 | `BangChamCongNgay.GioRaThucTe`, `ThoiGianKetThucCa` | Per employee/day/shift | NEEDS_POLICY_APPROVAL: `EarlyLeaveGraceMinutes` is NULL |
| B03 | Same as B01/B02 | Same shift; composite classification only | NEEDS_POLICY_APPROVAL: depends on B01 and B02 |
| B04 | Daily actual/planned intervals and `SoPhutLamViecThucTe` | Validated punch-to-shift assignment | BLOCKED_SOURCE: punch matching/adjustment exceptions must be confirmed; never equate with payable OT |
| B05 | `BangChamCongNgay.SoPhutCongChuan`, `SoPhutCongHopLe`, leave and adjustments | Comparable credited/expected minutes for a shift | NEEDS_POLICY_APPROVAL: tolerance, rounding, leave conversion and payable basis are unresolved |
| C01 | Raw punches and `PhanCongCa` | Employee + timestamp, including overnight candidate shifts | BLOCKED_SOURCE: matching rules and mapping are unresolved |
| C02 | Raw punches and `PhanCongCa` | Candidate shift compared with assigned shift | BLOCKED_SOURCE: matching and HOD reassignment semantics are unresolved |
| C03 | `PhanCongCa.Id`, `NgayLamViec`, `MaNhanVien`, `MaBoPhan`, `MaCa`, `MaLoaiNghiPhep`, `TrangThai`, start/end | Half-open interval overlap; excludes cancelled `TrangThai='5'`, off-day `MaCa='DO000'`, leave-coded rows, missing/invalid intervals | PARTIAL: read-only preview procedure and HR/Admin GraphQL query generated; no run/issue persistence or SQL integration test |
| C04 | `PhanCongCa` and raw punches | Overnight interval and matched events | BLOCKED_SOURCE: punch matching is unresolved |
| C05 | Same schedule fields as C03 | C03 pair whose `NgayLamViec` values match | PARTIAL: emitted separately from C03 in the preview; no run/issue persistence or SQL integration test |
| D01 | `NhanVienNghiPhep` employee/date/time/status; raw punches | Approved leave interval against punch interval | BLOCKED_SOURCE: approved-state and partial-day semantics need verification |
| D02 | `NhanVienNghiPhep.TinhTrang`, approval fields | Pending leave intersecting period | BLOCKED_SOURCE: status codes and approval lifecycle are not verified |
| D03 | Weekly-rest schedule and raw punches | Effective weekly-rest calendar | BLOCKED_SOURCE: authoritative weekly-rest source and exception policy are not verified |
| D04 | Leave and `PhanCongCa` intervals | Approved partial/full leave interval against scheduled interval | BLOCKED_SOURCE: hourly/half-day allocation policy is unresolved |
| E01 | Daily OT totals are present; approved OT request source not verified | Actual interval against approved OT interval | BLOCKED_SOURCE: authoritative request/approval source is missing |
| E02 | Approved OT request source and raw punches | Approved interval against verified work evidence | BLOCKED_SOURCE: authoritative OT source is missing |
| E03 | Approved OT request source and raw punches | Interval containment/overlap, not just totals | BLOCKED_SOURCE: authoritative OT source is missing |
| E04 | OT and standard-work intervals | Half-open interval intersection | BLOCKED_SOURCE: authoritative OT intervals and break handling are missing |
| F01 | `NhanVien.NgayTuyenDung`; `HopDongLaoDong.NgayBatDau/NgayKetThuc/TrangThaiHopDong` | Effective employment interval | BLOCKED_SOURCE: contract status, probation exception and rehire rules need verification |
| F02 | `NhanVien.NgayNghiViec`; contract end/effective status | Effective termination and rehire periods | BLOCKED_SOURCE: termination/rehire semantics need verification |
| F03 | `NhanVienCongViec.NgayBoNhiem/NgayKetThuc/MaBoPhan`; attendance department | Department history effective at work date | BLOCKED_SOURCE: historical-row uniqueness and effective-date semantics need verification |
| G01 | `BangChamCongNgay` and `BangChamCongThang` minute/day/cong totals | Same period, employee, department, same unit and rounding | BLOCKED_SOURCE: exact comparable metric and rounding are unapproved |
| G02 | `PheDuyetCongBoPhan.DataVersion`, `DoiSoatCong.DataVersion` | Source version captured at approval | BLOCKED_SOURCE: no source version ledger and not all writers/invalidation paths have been enumerated |
| G03 | `BangChamCongThang.KyChamCongId`, employee, department, status | Active aggregate definition and period scope | BLOCKED_SOURCE: active/superseded version semantics need verification |
| H01 | `NgayLe` date range/status, punches, assignments | Effective applicable holiday interval | BLOCKED_SOURCE: holiday applicability and log matching need verification |
| H02 | `NgayLe`, `PhanCongCa`, raw punches | Holiday + work assignment + valid punch match | BLOCKED_SOURCE: holiday applicability and punch matching need verification |
| H03 | `NgayLe` and weekly-rest source | Holiday/week-rest intersection | NEEDS_POLICY_APPROVAL/BLOCKED_SOURCE: weekly-rest and compensatory-rest policy/source missing |
| H04 | Shift intervals, raw punches, holiday intervals, break minutes | Split verified work intervals at midnight and holiday boundaries | BLOCKED_SOURCE: punch/event matching and break attribution need verification |

## C03/C05 preview semantics

- The SQL uses half-open interval comparisons (`startA < endB AND startB < endA`), so adjacent shifts that only touch at an endpoint do not overlap.
- It selects pairs for the requested period whose intervals intersect that period, including an assignment that began before the period but ends inside it.
- It ignores confirmed cancellation code `5`, the verified off-day code `DO000`, rows with `MaLoaiNghiPhep`, and null/non-positive intervals. Other schedule states are not interpreted as approved/active policy, so the preview is advisory and not a close gate.
- A same-work-date pair produces both C03 and C05 records, preserving the distinct rule identity.
- The preview does not read or write reconciliation runs, issue rows, `DataVersion`, approvals, or snapshots. It is not a close gate.
