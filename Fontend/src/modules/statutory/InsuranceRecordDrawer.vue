<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import { saveReportFile, type ReportFile } from '@/services/api/report-download';
import {
  dateLabel,
  declarationFields,
  employeeFields,
  recordStatuses,
  validRecordDate,
  type InsuranceRecord,
} from './insurance-records';
import {
  closeInsuranceBook,
  deleteInsuranceRecord,
  getDeclarationPdf,
  issueInsuranceBook,
  recordError,
} from './insurance-records.service';

const props = defineProps<{
  record: InsuranceRecord;
  mode: 'view' | 'issue' | 'close' | 'delete' | 'print';
}>();
const emit = defineEmits<{ dismiss: []; changed: [string] }>();
const titles = {
  view: 'Chi tiết hồ sơ BHXH',
  issue: 'Cấp sổ BHXH',
  close: 'Chốt sổ BHXH',
  delete: 'Xóa hồ sơ BHXH',
  print: 'In tờ khai TK1-TS',
};
const saving = ref(false);
const loading = ref(false);
const error = ref('');
const bookDate = ref(
  (props.mode === 'issue' ? props.record.ngayCapSo : props.record.ngayChotSoBHXH) ?? '',
);
const endDate = ref(props.record.ngayNghiViec ?? '');
const decision = ref(props.record.soQuyetDinh ?? '');
const pdf = ref<ReportFile>();
const pdfUrl = ref('');
let mounted = true;
const title = computed(() => titles[props.mode]);
const details = computed(() => [
  {
    label: 'Trạng thái sổ',
    value: recordStatuses[props.record.trangThaiSo] || props.record.trangThaiSo,
  },
  { label: 'Đăng ký lần đầu', value: props.record.dangKyLanDau ? 'Có' : 'Không' },
  { label: 'Số sổ BHXH', value: props.record.soSoBHXH },
  ...declarationFields.map(({ key, label }) => ({ label, value: props.record[key] })),
  { label: 'Ngày tham gia cơ quan', value: dateLabel(props.record.ngayThamGiaCoQuan) },
  { label: 'Ngày lập tờ khai', value: dateLabel(props.record.ngayLapToKhai) },
  { label: 'Ngày cấp sổ', value: dateLabel(props.record.ngayCapSo) },
  { label: 'Ngày chốt sổ', value: dateLabel(props.record.ngayChotSoBHXH) },
  { label: 'Ngày nghỉ việc', value: dateLabel(props.record.ngayNghiViec) },
  { label: 'Số quyết định', value: props.record.soQuyetDinh },
  { label: 'Người tạo', value: props.record.createdBy },
  { label: 'Ngày tạo', value: dateLabel(props.record.createdAt) },
  { label: 'Người cập nhật', value: props.record.updatedBy },
  { label: 'Ngày cập nhật', value: dateLabel(props.record.updatedAt) },
]);

async function loadPdf() {
  loading.value = true;
  error.value = '';
  try {
    const file = await getDeclarationPdf(props.record.maNV);
    if (!mounted) return;
    if (file.blob.type !== 'application/pdf') throw new Error('Invalid PDF type');
    pdf.value = file;
    pdfUrl.value = URL.createObjectURL(file.blob);
  } catch (cause) {
    if (mounted) error.value = recordError(cause, 'Không thể tải tờ khai TK1-TS.');
  } finally {
    if (mounted) loading.value = false;
  }
}

onMounted(() => {
  if (props.mode === 'print') void loadPdf();
});
onUnmounted(() => {
  mounted = false;
  if (pdfUrl.value) URL.revokeObjectURL(pdfUrl.value);
});

async function submit() {
  if (saving.value || props.mode === 'view' || props.mode === 'print') return;
  error.value = '';
  if (props.mode !== 'delete' && !validRecordDate(bookDate.value)) {
    error.value = props.mode === 'issue' ? 'Nhập ngày cấp sổ hợp lệ.' : 'Nhập ngày chốt sổ hợp lệ.';
    return;
  }
  if (props.mode === 'close' && endDate.value && !validRecordDate(endDate.value)) {
    error.value = 'Ngày nghỉ việc không hợp lệ.';
    return;
  }
  saving.value = true;
  const maNV = props.record.maNV;
  try {
    if (props.mode === 'issue') {
      await issueInsuranceBook(maNV, bookDate.value);
      emit('changed', 'Đã lưu ngày cấp sổ BHXH.');
    } else if (props.mode === 'close') {
      await closeInsuranceBook(maNV, {
        ngayChotSoBHXH: bookDate.value,
        ngayNghiViec: endDate.value || null,
        soQuyetDinh: decision.value.trim() || null,
      });
      emit('changed', 'Đã chốt sổ BHXH.');
    } else {
      await deleteInsuranceRecord(maNV);
      emit('changed', 'Đã xóa hồ sơ BHXH.');
    }
  } catch (cause) {
    error.value = recordError(cause, 'Thao tác chưa được lưu. Vui lòng thử lại.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <AppDrawer
    :visible="true"
    :header="title"
    :aria-label="title"
    position="right"
    :style="{
      width: mode === 'print' ? '920px' : mode === 'view' ? '650px' : '480px',
      maxWidth: '100vw',
    }"
    :show-close-icon="!saving"
    :dismissable="!saving"
    :close-on-escape="!saving"
    @update:visible="!$event && !saving && emit('dismiss')"
  >
    <div class="bhxh-drawer">
      <header class="bhxh-person">
        <i
          class="pi pi-user"
          aria-hidden="true"
        />
        <div>
          <strong>{{ record.hoTen || record.maNV }}</strong><small>{{ record.maNV }} ·
            {{ record.tenBoPhan || record.maBoPhan || 'Chưa có bộ phận' }}</small>
        </div>
      </header>
      <template v-if="mode === 'view'">
        <h3>Thông tin nhân viên</h3>
        <dl class="bhxh-detail-grid">
          <div
            v-for="field in employeeFields(record)"
            :key="field.label"
          >
            <dt>{{ field.label }}</dt>
            <dd>{{ field.value || '—' }}</dd>
          </div>
        </dl>
        <h3>Thông tin bảo hiểm và lịch sử</h3>
        <dl class="bhxh-detail-grid">
          <div
            v-for="field in details"
            :key="field.label"
          >
            <dt>{{ field.label }}</dt>
            <dd>{{ field.value || '—' }}</dd>
          </div>
        </dl>
      </template>
      <template v-else-if="mode === 'print'">
        <p
          v-if="loading"
          role="status"
        >
          Đang tạo bản PDF…
        </p>
        <div v-else-if="error">
          <p
            role="alert"
            class="bhxh-error"
          >
            {{ error }}
          </p>
          <AppButton
            label="Thử lại"
            outlined
            @click="loadPdf"
          />
        </div>
        <template v-else-if="pdf">
          <div class="bhxh-pdf-toolbar">
            <p>Dùng biểu tượng máy in trong trình xem PDF để in tờ khai.</p>
            <AppButton
              label="Tải PDF"
              icon="pi pi-download"
              outlined
              @click="saveReportFile(pdf)"
            />
          </div>
          <iframe
            :src="pdfUrl"
            title="Bản xem trước tờ khai BHXH TK1-TS"
            class="bhxh-pdf"
          />
        </template>
      </template>
      <form
        v-else
        novalidate
        @submit.prevent="submit"
      >
        <fieldset
          class="bhxh-drawer-fields"
          :disabled="saving"
        >
          <legend class="sr-only">
            {{ title }}
          </legend>
          <p v-if="mode === 'delete'">
            Xóa hồ sơ BHXH của nhân viên <strong>{{ record.maNV }}</strong>?
          </p>
          <template v-else>
            <label>
              {{ mode === 'issue' ? 'Ngày cấp sổ' : 'Ngày chốt sổ' }} *
              <input
                v-model="bookDate"
                type="date"
                required
              >
            </label>
            <template v-if="mode === 'close'">
              <label>Ngày nghỉ việc <input
                v-model="endDate"
                type="date"
              ></label>
              <label>Số quyết định <input
                v-model="decision"
                maxlength="50"
              ></label>
            </template>
          </template>
        </fieldset>
        <p
          v-if="error"
          role="alert"
          class="bhxh-error"
        >
          {{ error }}
        </p>
        <div class="bhxh-form-footer">
          <AppButton
            type="button"
            label="Hủy"
            severity="secondary"
            outlined
            :disabled="saving"
            @click="emit('dismiss')"
          />
          <AppButton
            type="submit"
            :label="mode === 'delete' ? 'Xác nhận xóa' : title"
            :severity="mode === 'delete' ? 'danger' : undefined"
            :loading="saving"
          />
        </div>
      </form>
    </div>
  </AppDrawer>
</template>
