import { onScopeDispose, ref, watch } from 'vue';
import { employeeService } from '@/services/modules/employee.service';
import type { EmployeeDto } from '@/types/employee.type';

export function useContractEmployeeProfile(
  employeeCode: () => string,
  initialEmployee: () => EmployeeDto | undefined = () => undefined,
) {
  const employee = ref<EmployeeDto>();
  const loading = ref(false);
  const error = ref('');
  let sequence = 0;
  let pending: { code: string; promise: Promise<EmployeeDto | undefined> } | undefined;

  async function load(force = false): Promise<EmployeeDto | undefined> {
    const code = employeeCode().trim();
    const initial = initialEmployee();
    if (!force && code && initial?.maNhanVien === code) {
      ++sequence;
      pending = undefined;
      employee.value = initial;
      loading.value = false;
      error.value = '';
      return initial;
    }
    if (!force && code && employee.value?.maNhanVien === code) return employee.value;
    if (!force && code && pending?.code === code) return pending.promise;
    const current = ++sequence;
    employee.value = undefined;
    error.value = '';
    loading.value = !!code;
    pending = undefined;
    if (!code) return;
    const promise = employeeService
      .getEmployeeDetail(code)
      .then((result) => {
        if (current !== sequence) return;
        employee.value = result;
        return result;
      })
      .catch(() => {
        if (current === sequence)
          error.value = 'Không thể tải thông tin nhân viên. Vui lòng thử lại.';
        return undefined;
      })
      .finally(() => {
        if (current === sequence) {
          loading.value = false;
          pending = undefined;
        }
      });
    pending = { code, promise };
    return promise;
  }
  watch([employeeCode, initialEmployee], () => void load(), { immediate: true, flush: 'sync' });
  onScopeDispose(() => {
    ++sequence;
  });
  return { employee, loading, error, load };
}
