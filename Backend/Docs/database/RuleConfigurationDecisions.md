# Attendance rule configuration decisions

No payroll-affecting policy has been inferred or approved in this implementation.

| Setting | Continuation DEV proposal | Current implementation |
|---|---:|---|
| Duplicate punch window | 60 seconds | Not applied; requires event semantics and approval |
| Early check-in search window | 120 minutes | Not applied; requires matching policy |
| Late check-out search window | 180 minutes | Not applied; requires matching policy |
| Late grace | NULL | B01/B03 return no result until approved |
| Early-leave grace | NULL | B02/B03 return no result until approved |
| Minimum rest between shifts | NULL | No rest-period finding is generated |
| Minimum overtime | NULL | No payable OT conclusion is generated |
| OT rounding | NULL | No OT rounding is applied |
| Attendance rounding | NULL | No attendance rounding is applied |
| Time zone | `Asia/Ho_Chi_Minh` | Existing SQL `datetime`/`datetime2` values remain local wall-clock values; no UTC conversion is invented |
| Source-sync cutoff | NULL | Missing punch findings are not emitted |
| Idempotency retention | 72 hours | Review-only schema proposal only; not enabled |
| Idempotency processing timeout | 30 minutes | No automatic retry/recovery is enabled |

`NOT_EVALUATED_POLICY` and `BLOCKED_SOURCE` are required outcomes for future execution; they must never be treated as PASS. The current C03/C05 endpoint is an explicitly read-only preview and does not claim either outcome is safe to close.
