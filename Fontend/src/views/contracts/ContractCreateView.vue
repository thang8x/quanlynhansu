<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import AppLoading from '@/components/common/AppLoading.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import ContractForm from '@/components/contracts/ContractForm.vue';
import ContractEmployeeInfo from '@/components/contracts/ContractEmployeeInfo.vue';
import ContractAllowanceTable from '@/components/contracts/ContractAllowanceTable.vue';
import ContractProposalPreview from '@/components/contracts/ContractProposalPreview.vue';
import { contractService } from '@/services/modules/contract.service';
import { contractApiError, ContractApiError, emptyContractForm } from '@/utils/contract-api';
import { contractDate, contractMoney, contractStatusLabel } from '@/utils/contract';
import { useContractPermission } from '@/composables/useContractPermission';
import { useToast } from '@/composables/useToast';
import { useConfirm } from '@/composables/useConfirm';
import type { ContractDto, CreateContractInput } from '@/types/contract-api';
import type { EmployeeDto } from '@/types/employee.type';
import { employeeService } from '@/services/modules/employee.service';
import ContractInsuranceDeclarationDialog from '@/components/contracts/ContractInsuranceDeclarationDialog.vue';
import { normalizeContractStatus } from '@/utils/contract';
const props = withDefaults(
  defineProps<{ mode?: 'INSERT' | 'READ' | 'EDIT'; contractId?: string }>(),
  {
    mode: 'INSERT',
    contractId: '',
  },
);
const emit = defineEmits<{ changed: []; busy: [boolean] }>();
const readonly = computed(() => props.mode === 'READ');
const editing = computed(() => props.mode === 'EDIT');
const route = useRoute();
const renewalEmployeeCode = computed(() =>
  !readonly.value && typeof route.query.maNhanVien === 'string'
    ? route.query.maNhanVien.trim()
    : '',
);
const initial = computed(() =>
  renewalEmployeeCode.value
    ? { ...emptyContractForm(), maNhanVien: renewalEmployeeCode.value }
    : undefined,
);
const hasPermission = useContractPermission(),
  toast = useToast(),
  router = useRouter(),
  confirm = useConfirm();
const allowed = computed(() => hasPermission(readonly.value ? 'HOPDONG_VIEW' : 'HOPDONG_CREATE'));
const detail = ref<ContractDto>();
const contractEmployee = ref<EmployeeDto>();
const employeeProfileError = ref('');
const initialDepartment = ref('');
const initialDepartmentLabel = ref('');
const loadingDetail = ref(false),
  saving = ref(false),
  changingStatus = ref(false),
  proposalVisible = ref(false),
  dirty = ref(false);
const createdId = ref('');
const editInitial = computed<CreateContractInput | undefined>(() => {
  if (!editing.value || !detail.value) return undefined;
  const item = detail.value;
  return {
    maNhanVien: item.maNhanVien,
    soHopDongLaoDong: item.soHopDongLaoDong,
    maLoaiHopDong: item.maLoaiHopDong,
    maChucVu: item.maChucVu || '',
    ngayKyHopDong: item.ngayKyHopDong?.slice(0, 10) || '',
    ngayBatDau: item.ngayBatDau?.slice(0, 10) || '',
    ngayKetThuc: item.ngayKetThuc?.slice(0, 10) || '',
    luongCoBan: item.luongCoBan,
    mucDongBHXH: item.mucDongBHXH,
    luongPhuCap: item.luongPhuCap,
    tongThuNhap: item.tongThuNhap,
    luongThuViec: item.luongThuViec,
    trangThaiHopDong: item.trangThaiHopDong,
    ghiChu: item.ghiChu || '',
    phuCaps: (item.phuCaps || []).map((row) => ({
      maPhuCap: row.maPhuCap,
      tenPhuCap: row.tenPhuCap,
      soTien: row.soTien ?? 0,
      tyLe: row.tyLe,
      mucTinh: row.mucTinh,
      ghiChu: row.ghiChu,
    })),
  };
});
const canEdit = computed(
  () =>
    editing.value &&
    !!detail.value &&
    normalizeContractStatus(detail.value.trangThaiHopDong) === 'DRAFT',
);
const creationConfirmed = ref(false);
const insuranceDialogVisible = ref(false);
const insuranceEmployee = ref<EmployeeDto | null>(null);
const createdContractInput = ref<CreateContractInput>();
const busy = computed(() => saving.value || changingStatus.value);
const error = ref('');
let sequence = 0;
const readFields = computed(() => {
  const item = detail.value;
  if (!item) return [];
  return [
    ['Mã hợp đồng', item.id],
    ['Mã nhân viên', item.maNhanVien],
    ['Nhân viên', item.tenNhanVien],
    ['Số hợp đồng', item.soHopDongLaoDong],
    ['Loại hợp đồng', item.tenLoaiHopDong || item.maLoaiHopDong],
    ['Chức vụ', item.tenChucVu || item.maChucVu],
    ['Ngày ký', contractDate(item.ngayKyHopDong)],
    ['Ngày bắt đầu', contractDate(item.ngayBatDau)],
    ['Ngày kết thúc', contractDate(item.ngayKetThuc || null)],
    ['Lương cơ bản', contractMoney(item.luongCoBan)],
    ['Mức đóng BHXH', contractMoney(item.mucDongBHXH ?? null)],
    ['Lương phụ cấp', contractMoney(item.luongPhuCap ?? null)],
    ['Tổng thu nhập', contractMoney(item.tongThuNhap)],
    ['Lương thử việc', contractMoney(item.luongThuViec)],
    ['Ngày duyệt', contractDate(item.ngayDuyetHopDong || null)],
    ['Người ký duyệt', item.nguoiKyDuyet],
    ['Trạng thái', contractStatusLabel(item.trangThaiHopDong, item.tenTrangThaiHopDong)],
    ['Ghi chú', item.ghiChu],
  ];
});
async function load() {
  const current = ++sequence;
  detail.value = undefined;
  contractEmployee.value = undefined;
  employeeProfileError.value = '';
  initialDepartment.value = '';
  initialDepartmentLabel.value = '';
  error.value = '';
  if (!allowed.value || (!readonly.value && !editing.value)) {
    loadingDetail.value = false;
    return;
  }
  loadingDetail.value = true;
  try {
    const item = await contractService.getById(props.contractId);

    const [employeeResult, historyResult] = await Promise.allSettled([
      employeeService.getEmployeeDetail(item.maNhanVien),
      editing.value ? contractService.getEmployeeHistory(item.maNhanVien) : Promise.resolve([]),
    ]);
    if (current !== sequence) return;
    const employee = employeeResult.status === 'fulfilled' ? employeeResult.value : undefined;
    contractEmployee.value = employee;
    if (employeeResult.status === 'rejected')
      employeeProfileError.value = 'Không thể tải thông tin nhân viên. Vui lòng thử lại.';
    const historical =
      historyResult.status === 'fulfilled'
        ? historyResult.value.find((contract) => contract.id === item.id)
        : undefined;
    initialDepartment.value = String(historical?.maBoPhan || employee?.maBoPhan || '').trim();
    initialDepartmentLabel.value = String(historical?.tenBoPhan || employee?.tenBoPhan || '');
    detail.value = {
      ...item,
      tenChucVu: item.tenChucVu || historical?.tenChucVu || String(employee?.tenChucVu || ''),
      maChucVu: item.maChucVu || historical?.maChucVu || String(employee?.maChucVu || ''),
    };
  } catch (e) {
    if (current === sequence) {
      error.value = contractApiError(e);
      toast.error(error.value);
    }
  } finally {
    if (current === sequence) loadingDetail.value = false;
  }
}
watch(
  () => [props.mode, props.contractId, allowed.value],
  () => {
    proposalVisible.value = false;
    void load();
  },
  { immediate: true },
);
watch(busy, (value) => emit('busy', value));
onBeforeUnmount(() => {
  ++sequence;
});
async function save(input: CreateContractInput) {
  if (busy.value || readonly.value || !allowed.value || creationConfirmed.value) return;
  if (
    editing.value &&
    (!detail.value || normalizeContractStatus(detail.value.trangThaiHopDong) !== 'DRAFT')
  )
    return;
  saving.value = true;
  error.value = '';
  try {
    const result = editing.value
      ? await contractService.update({ id: detail.value!.id, ...input })
      : await contractService.create(input);
    if (!result.success) {
      error.value = result.message;
      toast.error(result.message);
      return;
    }
    creationConfirmed.value = true;
    dirty.value = false;
    if (!result.data?.id)
      throw new ContractApiError(
        'Máy chủ chưa trả về mã hợp đồng. Vui lòng kiểm tra danh sách trước khi tạo lại.',
      );
    createdId.value = result.data.id;
    dirty.value = false;
    toast.success(result.message);
    createdContractInput.value = JSON.parse(JSON.stringify(input));
    if (await checkInsuranceAfterContractSave(input)) return;
  } catch (e) {
    error.value = contractApiError(e);
    toast.error(error.value);
  } finally {
    saving.value = false;
  }
  if (createdId.value) await router.push('/contracts/' + encodeURIComponent(createdId.value));
}
async function checkInsuranceAfterContractSave(input: CreateContractInput): Promise<boolean> {
  try {
    if (await contractService.hasInsuranceRecord(input.maNhanVien)) return false;
  } catch (e) {
    error.value = 'Hợp đồng đã được lưu. Không thể kiểm tra hồ sơ BHXH: ' + contractApiError(e);
    toast.error(error.value);
    return true;
  }
  const proceed = await new Promise<boolean>((resolve) =>
    confirm(() => resolve(true), {
      message: 'Bạn cần thêm bước tạo bảo hiểm xã hội ?',
      acceptLabel: 'Tạo bảo hiểm xã hội',
      reject: () => resolve(false),
    }),
  );
  if (!proceed) return false;
  try {
    insuranceEmployee.value = await employeeService.getEmployeeDetail(input.maNhanVien);
  } catch {
    insuranceEmployee.value = null;
  }
  insuranceDialogVisible.value = true;
  return true;
}
async function changed() {
  await load();
  emit('changed');
}
async function changeStatus(next: 'PENDING' | 'SIGNED' | 'ACTIVE') {
  const item = detail.value;
  if (busy.value || !readonly.value || !allowed.value || !item) return;
  const current = normalizeContractStatus(item.trangThaiHopDong);
  if (
    (next === 'PENDING' && current !== 'DRAFT') ||
    (next === 'SIGNED' && current !== 'PENDING') ||
    (next === 'ACTIVE' && current !== 'SIGNED')
  )
    return;

  changingStatus.value = true;
  error.value = '';
  try {
    const result = await contractService.changeStatus(item.id, next);
    if (!result.success) {
      error.value = result.message;
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    await changed();
  } catch (e) {
    error.value = contractApiError(e);
    toast.error(error.value);
  } finally {
    changingStatus.value = false;
  }
}
onBeforeRouteLeave(() => {
  if (busy.value) return false;
  if (readonly.value || !dirty.value) return true;
  return new Promise<boolean>((resolve) =>
    confirm(() => resolve(true), {
      message: 'Các thay đổi chưa lưu sẽ bị mất. Bạn muốn rời màn hình?',
      acceptLabel: 'Rời màn hình',
      reject: () => resolve(false),
    }),
  );
});
</script>
<template>
  <section class="contract-page" :class="{ 'contract-page--medium': !readonly }">
    <div v-if="!readonly" class="page-heading">
      <div>
        <RouterLink to="/contracts"> Hợp đồng lao động </RouterLink>
        <h1>
          {{
            editing
              ? 'Chỉnh sửa hợp đồng lao động'
              : renewalEmployeeCode
                ? 'Tái ký hợp đồng'
                : 'Tạo hợp đồng lao động'
          }}
        </h1>
      </div>
    </div>
    <p v-if="!allowed" role="alert">Bạn không có quyền thực hiện thao tác này.</p>
    <template v-else>
      <AppLoading v-if="loadingDetail" />
      <AppErrorState v-else-if="readonly && error" :error="error" @retry="load" />
      <template v-else-if="readonly && detail">
        <div class="summary-card">
          <h2>{{ detail.soHopDongLaoDong }}</h2>
          <p>{{ detail.tenNhanVien || detail.maNhanVien }}</p>
          <AppStatusBadge
            :label="contractStatusLabel(detail.trangThaiHopDong, detail.tenTrangThaiHopDong)"
            severity="info"
          />
        </div>
        <section class="profile-panel">
          <h2>Thông tin hợp đồng</h2>
          <ContractEmployeeInfo
            class="employee-profile-summary"
            :employee="contractEmployee"
            :error="employeeProfileError"
            @retry="load"
          />
          <dl class="read-fields">
            <div v-for="[label, value] in readFields" :key="label">
              <dt>{{ label }}</dt>
              <dd>{{ value || '—' }}</dd>
            </div>
          </dl>
        </section>
        <ContractAllowanceTable :model-value="detail.phuCaps || []" readonly />
        <div class="contract-actions">
          <AppButton
            v-if="
              normalizeContractStatus(detail.trangThaiHopDong) === 'DRAFT' &&
              hasPermission('HOPDONG_CREATE')
            "
            label="Chỉnh sửa"
            icon="pi pi-pencil"
            severity="secondary"
            outlined
            :disabled="busy || loadingDetail"
            @click="router.push({ path: '/contracts/edit/' + encodeURIComponent(detail.id) })"
          />
          <AppButton
            label="Xem và in tờ trình ký hợp đồng"
            icon="pi pi-print"
            severity="secondary"
            outlined
            :disabled="busy || loadingDetail"
            @click="proposalVisible = true"
          />
          <AppButton
            v-if="
              normalizeContractStatus(detail.trangThaiHopDong) === 'DRAFT' &&
              hasPermission('HOPDONG_STATUS_UPDATE')
            "
            label="Chuyển chờ ký"
            icon="pi pi-arrow-right"
            :loading="changingStatus"
            :disabled="busy || loadingDetail"
            @click="changeStatus('PENDING')"
          />
          <AppButton
            v-else-if="
              normalizeContractStatus(detail.trangThaiHopDong) === 'PENDING' &&
              hasPermission('HOPDONG_STATUS_UPDATE')
            "
            label="Xác nhận đã ký"
            icon="pi pi-pencil"
            :loading="changingStatus"
            :disabled="busy || loadingDetail"
            @click="changeStatus('SIGNED')"
          />
          <AppButton
            v-else-if="
              normalizeContractStatus(detail.trangThaiHopDong) === 'SIGNED' &&
              hasPermission('HOPDONG_STATUS_UPDATE')
            "
            label="Đưa vào hiệu lực"
            icon="pi pi-send"
            :loading="changingStatus"
            :disabled="busy || loadingDetail"
            @click="changeStatus('ACTIVE')"
          />
        </div>
        <ContractProposalPreview
          :record="proposalVisible ? detail : null"
          @close="proposalVisible = false"
        />
      </template>
      <template v-else-if="!readonly">
        <p v-if="error" role="alert" class="field-error">
          {{ error }}
        </p>
        <p v-if="editing && !loadingDetail && detail && !canEdit" role="alert" class="field-error">
          Hợp đồng chỉ được chỉnh sửa khi đang ở trạng thái Nháp (DRAFT).
        </p>
        <RouterLink v-if="createdId" :to="'/contracts/' + encodeURIComponent(createdId)">
          Xem hợp đồng vừa tạo
        </RouterLink>
        <ContractForm
          v-else-if="!creationConfirmed && (!editing || canEdit)"
          :initial="editing ? editInitial : initial"
          :initial-employee="contractEmployee"
          :initial-department="initialDepartment"
          :initial-department-label="initialDepartmentLabel"
          :initial-position-label="detail?.tenChucVu"
          :lock-employee="Boolean(renewalEmployeeCode) || editing"
          :saving="saving"
          @cancel="router.push('/contracts')"
          @submit="save"
          @dirty="dirty = $event"
        />
      </template>
    </template>
    <ContractInsuranceDeclarationDialog
      v-if="createdContractInput"
      v-model:visible="insuranceDialogVisible"
      :contract="createdContractInput"
      :employee="insuranceEmployee"
      :contract-id="createdId"
    />
  </section>
</template>
<style scoped>
.contract-page {
  max-width: 1200px;
  min-width: 0;
  margin: 0 auto;
}
.contract-page--medium {
  max-width: 960px;
  padding-bottom: 12px;
}
.contract-page--medium .page-heading {
  padding: 4px 2px 6px;
}
.contract-page--medium .page-heading h1 {
  font-size: 23px;
  letter-spacing: -0.4px;
  line-height: 1.4;
  color: #1e293b;
}
.page-heading {
  margin-bottom: 18px;
}
.page-heading a {
  color: #0067c0;
  font-size: 12px;
  font-weight: 600;
}
.page-heading h1 {
  margin: 10px 0 0;
  font-size: 26px;
  font-weight: 600;
}
.summary-card,
.profile-panel {
  border: 1px solid #e6eaf0;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
}
.summary-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px 16px;
  margin-bottom: 16px;
  padding: 18px 20px;
  background: #fff;
}
.summary-card h2,
.summary-card p {
  margin: 0;
}
.summary-card h2 {
  font-size: 17px;
}
.summary-card p {
  grid-row: 2;
  color: #64748b;
  font-size: 12px;
}
.summary-card :deep(.p-tag),
.summary-card :deep(.app-status-badge) {
  grid-column: 2;
  grid-row: 1 / 3;
}
.profile-panel {
  padding: 22px 24px;
  background: #fff;
}
.profile-panel h2 {
  margin: 0 0 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid #edf0f4;
}
.contract-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #edf0f4;
}
.contract-actions :deep(.p-button) {
  min-height: 40px;
  border-radius: 8px;
}
.employee-profile-summary {
  margin-bottom: 20px;
}
.read-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}
dt {
  color: #64748b;
  font-size: 12px;
}
dd {
  margin: 6px 0 0;
  overflow-wrap: anywhere;
}
.field-error {
  color: #b42318;
}
@media (max-width: 600px) {
  .read-fields {
    grid-template-columns: 1fr;
  }
}
</style>
