import { computed, onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { getApiErrorMessage } from '@/utils/error-message';
import {
  allocateServiceCharge,
  getServiceChargePeriod,
  getServiceChargeStaff,
  serviceChargeCurrentMonth,
  type ServiceChargeConfig,
  type ServiceChargeStaffPage,
} from '@/services/modules/service-charge.service';

export function useServiceChargeWorkspace(selectedPeriod?: MaybeRefOrGetter<string>) {
  // Tab kỳ lương dùng tháng đang mở; trang Service Charge độc lập dùng tháng hiện tại.
  const period = computed(() =>
    selectedPeriod ? toValue(selectedPeriod) : serviceChargeCurrentMonth(),
  );
  const master = ref<ServiceChargeConfig | null>(null);
  const list = ref<ServiceChargeStaffPage | null>(null);
  const loading = ref(true);
  const listLoading = ref(false);
  const allocating = ref(false);
  const loadError = ref('');
  const listError = ref('');
  const notice = ref('');
  const success = ref(false);
  let masterRequest: AbortController | undefined;
  let listRequest: AbortController | undefined;
  let version = 0;

  async function loadStaff(page = 1, pageSize = list.value?.pageSize ?? 20) {
    if (!master.value) return;
    listRequest?.abort();
    const controller = new AbortController();
    listRequest = controller;
    const id = master.value.id;
    listLoading.value = true;
    listError.value = '';
    try {
      const rows = await getServiceChargeStaff(id, page, pageSize, controller.signal);
      if (controller.signal.aborted || master.value?.id !== id) return;
      list.value = rows;
    } catch (error) {
      if (!controller.signal.aborted) listError.value = getApiErrorMessage(error);
    } finally {
      if (!controller.signal.aborted) listLoading.value = false;
    }
  }

  async function load() {
    masterRequest?.abort();
    listRequest?.abort();
    const controller = new AbortController();
    masterRequest = controller;
    const current = ++version;
    loading.value = true;
    listLoading.value = false;
    loadError.value = '';
    listError.value = '';
    notice.value = '';
    master.value = null;
    list.value = null;
    try {
      const saved = await getServiceChargePeriod(period.value, controller.signal);
      if (current !== version) return;
      master.value = saved;
      if (saved) await loadStaff();
    } catch (error) {
      if (current === version) loadError.value = getApiErrorMessage(error);
    } finally {
      if (current === version) loading.value = false;
    }
  }

  async function allocate() {
    if (!master.value || allocating.value || loading.value) return;
    const current = version;
    allocating.value = true;
    notice.value = '';
    try {
      const response = await allocateServiceCharge(master.value);
      if (current !== version) return;
      success.value = response.isResults && response.data?.result === 1;
      notice.value = response.data?.msg || response.message;
      // Chỉ tải kết quả mới khi procedure xác nhận thành công. Lỗi tải danh sách có nút thử lại riêng.
      if (success.value) await loadStaff(1);
    } catch (error) {
      if (current === version) {
        success.value = false;
        notice.value = getApiErrorMessage(error);
      }
    } finally {
      allocating.value = false;
    }
  }

  onScopeDispose(() => {
    version += 1;
    masterRequest?.abort();
    listRequest?.abort();
  });
  watch(period, () => {
    void load();
  });
  return {
    period,
    master,
    list,
    loading,
    listLoading,
    allocating,
    loadError,
    listError,
    notice,
    success,
    load,
    loadStaff,
    allocate,
  };
}
