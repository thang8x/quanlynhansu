<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import { getApiErrorMessage } from '@/utils/error-message';
import type { AttendanceCheckDetail } from './phase-one.service';
import {
  buildOvertimeDraft,
  checkOvertimeSource,
  overtimeDraftBlock,
  overtimeErrorMessage,
  overtimeMinutes,
  suggestedOvertimeRange,
} from './reconciliation-overtime';
import { overtimeNeedsConfirmation } from './reconciliation-overtime-warnings';
import {
  getOvertimeSource,
  saveOvertimeDraft,
  type OvertimeSource,
} from './reconciliation-overtime.service';

const props = defineProps<{
  row: AttendanceCheckDetail;
  periodId: string;
  codes: string[];
}>();
const emit = defineEmits<{ modal: [open: boolean] }>();
const stage = ref<'confirm' | 'draft'>();
const source = ref<OvertimeSource>();
const loading = ref(false);
const saving = ref(false);
const actionError = ref('');
const formError = ref('');
const savedMessage = ref('');
const start = ref('');
const end = ref('');
const reason = ref('');
const requestKeys = new Map<string, string>();
let sourceRequest: AbortController | undefined;

const blocked = computed(() => source.value ? overtimeDraftBlock(source.value) : '');
const duration = computed(() => overtimeMinutes(start.value, end.value));
const formatNumber = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

watch(stage, (value) => emit('modal', !!value), { flush: 'sync' });
onUnmounted(() => {
  sourceRequest?.abort();
  if (stage.value) emit('modal', false);
});

function message(error: unknown) {
  return overtimeErrorMessage(error) ?? getApiErrorMessage(error);
}

function displayTime(value: string | null) {
  return value ? value.slice(0, 19).replace('T', ' ') : '—';
}

function close() {
  if (!saving.value) stage.value = undefined;
}

function newRequestKey() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 15) | 64;
  bytes[8] = (bytes[8]! & 63) | 128;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

async function open() {
  if (loading.value || stage.value) return;
  const controller = new AbortController();
  sourceRequest = controller;
  loading.value = true;
  actionError.value = '';
  savedMessage.value = '';
  source.value = undefined;
  try {
    const loaded = await getOvertimeSource(props.row, props.periodId, controller.signal);
    if (controller.signal.aborted) return;
    checkOvertimeSource(loaded, props.row, props.periodId);
    source.value = loaded;
    const range = suggestedOvertimeRange(loaded);
    start.value = range.start;
    end.value = range.end;
    reason.value = '';
    formError.value = '';
    stage.value = overtimeNeedsConfirmation(props.codes) ? 'confirm' : 'draft';
  } catch (error) {
    if (!controller.signal.aborted) actionError.value = message(error);
  } finally {
    if (sourceRequest === controller) {
      sourceRequest = undefined;
      loading.value = false;
    }
  }
}

async function submit() {
  if (!source.value || saving.value) return;
  formError.value = '';
  try {
    const input = buildOvertimeDraft(source.value, start.value, end.value, reason.value);
    const fingerprint = JSON.stringify(input);
    const requestKey = requestKeys.get(fingerprint) ?? newRequestKey();
    requestKeys.set(fingerprint, requestKey);
    saving.value = true;
    const saved = await saveOvertimeDraft({ ...input, requestKey });
    const id = typeof saved.id === 'string' || Number.isSafeInteger(saved.id) ? ' #' + saved.id : '';
    savedMessage.value = 'Đã lưu bản nháp tăng ca' + id + '.';
    stage.value = undefined;
  } catch (error) {
    formError.value = message(error);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <AppButton
    label="Log tăng ca"
    icon="pi pi-clock"
    outlined
    :loading="loading"
    :disabled="loading"
    @click="open"
  />
  <p v-if="actionError" class="overtime-action-message overtime-error" role="alert">{{ actionError }}</p>
  <p v-if="savedMessage" class="overtime-action-message overtime-success" role="status">{{ savedMessage }}</p>

  <Dialog
    :visible="!!stage"
    modal
    :draggable="false"
    :closable="!saving"
    :close-on-escape="!saving"
    :header="stage === 'confirm' ? 'Xác nhận log tăng ca' : 'Đăng ký tăng ca'"
    :style="{ width: stage === 'confirm' ? 'min(460px, calc(100vw - 28px))' : 'min(680px, calc(100vw - 28px))' }"
    @update:visible="close"
  >
    <div v-if="stage === 'confirm'" class="overtime-dialog">
      <p>Bạn có chắc chắn rằng bạn log tăng ca không ?</p>
      <div class="overtime-actions">
        <AppButton label="Hủy" severity="secondary" outlined @click="close" />
        <AppButton label="Tiếp tục" @click="stage = 'draft'" />
      </div>
    </div>

    <form v-else-if="source" class="overtime-dialog" novalidate @submit.prevent="submit">
      <div class="overtime-identity">
        <strong>{{ row.hoTen || source.maNhanVien }}</strong>
        <span>{{ source.maNhanVien }} · {{ source.ngayChamCong.slice(0, 10).split('-').reverse().join('/') }} · {{ source.maCa || '—' }}</span>
      </div>
      <dl class="overtime-source">
        <div><dt>Phút tăng ca theo nguồn</dt><dd>{{ source.soPhutTangCa }}</dd></div>
        <div><dt>Phút tăng ca đã duyệt</dt><dd>{{ source.soPhutTangCaDuyet }}</dd></div>
        <div><dt>Bắt đầu ca</dt><dd>{{ displayTime(source.thoiGianBatDauCa) }}</dd></div>
        <div><dt>Kết thúc ca</dt><dd>{{ displayTime(source.thoiGianKetThucCa) }}</dd></div>
        <div><dt>Giờ vào thực tế</dt><dd>{{ displayTime(source.gioVaoThucTe) }}</dd></div>
        <div><dt>Giờ ra thực tế</dt><dd>{{ displayTime(source.gioRaThucTe) }}</dd></div>
      </dl>
      <p v-if="blocked" class="overtime-error" role="alert">{{ blocked }}</p>
      <template v-else>
        <div class="overtime-form-grid">
          <label>
            <span>Bắt đầu tăng ca</span>
            <input v-model="start" type="datetime-local" step="1" required :disabled="saving">
          </label>
          <label>
            <span>Kết thúc tăng ca</span>
            <input v-model="end" type="datetime-local" step="1" required :disabled="saving">
          </label>
        </div>
        <p v-if="duration !== undefined">Thời lượng đăng ký <strong>{{ formatNumber.format(duration) }} phút</strong></p>
        <label>
          <span>Lý do tăng ca (không bắt buộc)</span>
          <textarea v-model="reason" rows="3" maxlength="2000" :disabled="saving" />
        </label>
      </template>
      <p v-if="formError" class="overtime-error" role="alert">{{ formError }}</p>
      <div class="overtime-actions">
        <AppButton :label="blocked ? 'Đóng' : 'Hủy'" severity="secondary" outlined :disabled="saving" @click="close" />
        <AppButton v-if="!blocked" type="submit" label="Lưu bản nháp" icon="pi pi-save" :loading="saving" :disabled="saving" />
      </div>
    </form>
  </Dialog>
</template>

<style scoped>
.overtime-dialog {
  display: grid;
  gap: 16px;
  min-width: 0;
  font-size: 15px;
  line-height: 1.45;
}
.overtime-dialog p,
.overtime-action-message {
  margin: 0;
}
.overtime-action-message {
  flex-basis: 100%;
}
.overtime-identity {
  display: grid;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid var(--p-content-border-color);
  border-radius: 8px;
  background: var(--p-content-hover-background);
  overflow-wrap: anywhere;
}
.overtime-identity strong {
  font-size: 17px;
}
.overtime-source,
.overtime-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 12px;
  margin: 0;
}
.overtime-source dt {
  color: var(--p-text-muted-color);
  font-size: 14px;
}
.overtime-source dd {
  margin: 3px 0 0;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.overtime-dialog label {
  display: grid;
  gap: 5px;
  min-width: 0;
  font-weight: 600;
}
.overtime-dialog input,
.overtime-dialog textarea {
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--p-form-field-border-color, #cbd5e1);
  border-radius: 6px;
  background: var(--p-form-field-background, #fff);
  color: inherit;
  font: inherit;
  font-weight: 400;
}
.overtime-dialog textarea {
  resize: vertical;
}
.overtime-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.overtime-error {
  color: #922d26;
}
.overtime-success {
  color: #17613d;
}
</style>
