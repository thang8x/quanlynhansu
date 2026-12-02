<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import AppErrorState from '@/components/common/AppErrorState.vue';
import AppForm from '@/components/common/AppForm.vue';
import AppLoading from '@/components/common/AppLoading.vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { useConfirm } from '@/composables/useConfirm';
import { usePermission } from '@/composables/usePermission';
import { useRecordDetail } from '@/composables/useRecordDetail';
import { useToast } from '@/composables/useToast';
import { getModule } from '@/constants/modules';
import { ApiError, apiErrorKey } from '@/services/api/apiErrorHandler';
import type { HrRecord } from '@/types/common';

const module = 'attendance';
const route = useRoute();
const { t, te, locale } = useI18n();
const { row, history, loading, error, load, save } = useRecordDetail(
  module,
  String(route.params.id),
);
const { fields } = getModule(module);
const permission = usePermission();
const confirm = useConfirm();
const toast = useToast();
const activeSection = ref<'information' | 'history'>('information');
const draft = ref<HrRecord>({ id: '', code: '', name: '', status: '' });
const editing = ref(false);
const busy = ref(false);
const formError = ref('');
const fieldErrors = ref<Record<string, string>>({});

const metrics = [
  { key: 'checkIn', icon: 'pi-sign-in' },
  { key: 'checkOut', icon: 'pi-sign-out' },
  { key: 'hours', icon: 'pi-clock' },
  { key: 'lateMinutes', icon: 'pi-stopwatch' },
];
const detailFields = ['code', 'employeeId', 'department', 'position', 'date', 'shift'];
const statusSeverities: Record<string, string> = {
  active: 'success',
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
  expired: 'danger',
};
const dateFormatter = computed(
  () => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeZone: 'UTC' }),
);
const numberFormatter = computed(() => new Intl.NumberFormat(locale.value));

function displayValue(value: unknown) {
  if (value == null || value === '') return '—';
  return typeof value === 'number' ? numberFormatter.value.format(value) : String(value);
}

function displayDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return displayValue(value);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.value.format(date);
}

function openEdit() {
  if (!row.value) return;
  draft.value = { ...row.value };
  formError.value = '';
  fieldErrors.value = {};
  editing.value = true;
}

async function submit(value: HrRecord) {
  busy.value = true;
  try {
    await save(value);
    editing.value = false;
    toast.success('success');
  } catch (e) {
    formError.value = apiErrorKey(e);
    fieldErrors.value = e instanceof ApiError ? e.fields : {};
    toast.error(formError.value);
  } finally {
    busy.value = false;
  }
}

function updateStatus(status: string) {
  confirm(async () => {
    if (row.value) await submit({ ...row.value, status });
  });
}

function print() {
  window.print();
}
</script>

<template>
  <AppLoading v-if="loading" />
  <AppErrorState
    v-else-if="error"
    :error="error"
    @retry="load"
  />
  <section
    v-else-if="row"
    class="attendance-detail"
    aria-labelledby="attendance-detail-title"
  >
    <RouterLink
      to="/attendance/daily"
      class="attendance-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      />
      {{ t('back') }}
    </RouterLink>

    <header class="attendance-header">
      <div class="attendance-identity">
        <span
          class="attendance-header-icon"
          aria-hidden="true"
        >
          <i class="pi pi-calendar-clock" />
        </span>
        <div>
          <h1 id="attendance-detail-title">
            {{ t('attendanceDetailTitle') }}
          </h1>
          <div class="attendance-employee">
            <span>{{ displayValue(row.name) }}</span>
            <AppStatusBadge
              v-if="row.status"
              :label="te(row.status) ? t(row.status) : row.status"
              :severity="statusSeverities[row.status] || 'secondary'"
            />
          </div>
        </div>
      </div>
      <div class="attendance-actions">
        <AppButton
          :label="t('print')"
          icon="pi pi-print"
          severity="secondary"
          outlined
          @click="print"
        />
        <AppButton
          v-if="permission.can(module, 'edit')"
          :label="t('edit')"
          icon="pi pi-pencil"
          @click="openEdit"
        />
        <AppButton
          v-if="row.status === 'pending' && permission.can(module, 'approve')"
          :label="t('approve')"
          :disabled="busy"
          @click="updateStatus('approved')"
        />
        <AppButton
          v-if="row.status === 'pending' && permission.can(module, 'reject')"
          :label="t('reject')"
          severity="danger"
          outlined
          :disabled="busy"
          @click="updateStatus('rejected')"
        />
      </div>
    </header>

    <dl class="attendance-metrics">
      <div
        v-for="metric in metrics"
        :key="metric.key"
        class="attendance-metric"
      >
        <dt>
          <i
            :class="['pi', metric.icon]"
            aria-hidden="true"
          />{{ t(metric.key) }}
        </dt>
        <dd>{{ displayValue(row[metric.key]) }}</dd>
      </div>
    </dl>

    <div class="attendance-panel">
      <div class="attendance-sections">
        <button
          v-for="section in ['information', 'history'] as const"
          :key="section"
          type="button"
          :aria-pressed="activeSection === section"
          @click="activeSection = section"
        >
          <i
            :class="['pi', section === 'information' ? 'pi-id-card' : 'pi-history']"
            aria-hidden="true"
          />
          {{ t(section) }}
        </button>
      </div>

      <div
        v-if="activeSection === 'information'"
        class="attendance-panel-body"
      >
        <dl class="attendance-fields">
          <div
            v-for="field in detailFields"
            :key="field"
          >
            <dt>{{ t(field) }}</dt>
            <dd>{{ field === 'date' ? displayDate(row[field]) : displayValue(row[field]) }}</dd>
          </div>
        </dl>
        <div class="attendance-note">
          <h2>{{ t('note') }}</h2>
          <p>{{ displayValue(row.note) }}</p>
        </div>
      </div>

      <div
        v-else
        class="attendance-panel-body"
      >
        <p
          v-if="!history.length"
          class="attendance-empty"
        >
          {{ t('noHistory') }}
        </p>
        <ul
          v-else
          class="attendance-history"
        >
          <li
            v-for="(item, index) in history"
            :key="index"
          >
            <i
              class="pi pi-history"
              aria-hidden="true"
            />
            <div>
              <strong>{{ t(item.action) }} · {{ item.code }}</strong>
              <time :datetime="item.date">{{ new Date(item.date).toLocaleString(locale) }}</time>
            </div>
          </li>
        </ul>
      </div>
    </div>

    <Dialog
      v-model:visible="editing"
      modal
      :header="t('edit')"
      :style="{ width: 'min(740px, calc(100vw - 32px))' }"
    >
      <p
        v-if="formError"
        class="field-error"
        role="alert"
      >
        {{ t(formError) }}
      </p>
      <AppForm
        class="attendance-edit-form"
        :record="draft"
        :fields="fields"
        :busy="busy"
        :server-errors="fieldErrors"
        @save="submit"
        @cancel="editing = false"
      />
    </Dialog>
  </section>
</template>

<style scoped>
.attendance-detail {
  --attendance-border: #dce5ef;
  --attendance-muted: #495a70;
  display: grid;
  gap: 20px;
  font-size: 15px;
  line-height: 1.5;
  color: #192b42;
}

.attendance-back {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 36px;
  color: var(--accent);
  font-weight: 600;
}

.attendance-back:hover {
  text-decoration: underline;
}

.attendance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px 28px;
  padding: clamp(18px, 3vw, 30px);
  border: 1px solid var(--attendance-border);
  border-radius: 14px;
  background: #eff6fd;
}

.attendance-identity,
.attendance-employee,
.attendance-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.attendance-identity {
  gap: 16px;
}

.attendance-header-icon {
  display: grid;
  flex: 0 0 52px;
  height: 52px;
  place-items: center;
  border-radius: 12px;
  background: #dcecff;
  color: var(--accent);
  font-size: 23px;
}

.attendance-header h1 {
  margin: 0;
  font-size: clamp(23px, 3vw, 32px);
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.attendance-employee {
  flex-wrap: wrap;
  margin-top: 8px;
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.attendance-actions {
  flex-wrap: wrap;
  gap: 8px;
}

.attendance-actions :deep(.p-button) {
  min-height: 40px;
  font-size: 14px;
}

.attendance-header :deep(.status-badge) {
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 600;
}

.attendance-metrics,
.attendance-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
}

.attendance-metric,
.attendance-panel {
  border: 1px solid var(--attendance-border);
  border-radius: 12px;
  background: var(--surface);
}

.attendance-metric {
  padding: 16px;
}

.attendance-detail dt,
.attendance-note h2 {
  margin: 0;
  color: var(--attendance-muted);
  font-size: 14px;
  font-weight: 600;
}

.attendance-metric dt {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attendance-metric dt i,
.attendance-history i {
  color: var(--accent);
}

.attendance-detail dd {
  margin: 5px 0 0;
  font-size: 16px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.attendance-metric dd {
  font-size: clamp(23px, 3vw, 30px);
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}

.attendance-sections {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--attendance-border);
}

.attendance-sections button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 8px 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--attendance-muted);
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.attendance-sections button:hover,
.attendance-sections button[aria-pressed='true'] {
  background: #e8f2ff;
  color: #00539e;
}

.attendance-panel-body {
  padding: clamp(16px, 3vw, 24px);
}

.attendance-fields {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px 24px;
}

.attendance-note {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--attendance-border);
}

.attendance-note p {
  margin: 5px 0 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.attendance-empty,
.attendance-history time {
  color: var(--attendance-muted);
}

.attendance-empty,
.attendance-history {
  margin: 0;
}

.attendance-history {
  display: grid;
  gap: 12px;
  padding: 0;
  list-style: none;
}

.attendance-history li {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #f4f7fb;
  overflow-wrap: anywhere;
}

.attendance-history time {
  display: block;
  font-size: 14px;
}

.attendance-edit-form :deep(.form-field > span),
.attendance-edit-form :deep(.p-inputtext),
.attendance-edit-form :deep(.p-select-label),
.attendance-edit-form :deep(.p-textarea) {
  font-size: 15px;
}

@media (max-width: 960px) {
  .attendance-metrics,
  .attendance-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 420px) {
  .attendance-fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .attendance-metric {
    padding: 12px;
  }
}

@media print {
  .attendance-back,
  .attendance-actions,
  .attendance-sections {
    display: none;
  }

  .attendance-header,
  .attendance-metric {
    break-inside: avoid;
  }
}
</style>
