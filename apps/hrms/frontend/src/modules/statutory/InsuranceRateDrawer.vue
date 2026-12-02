<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import AppDrawer from '@/components/common/AppDrawer.vue';
import {
  contributionGroups,
  formatRate,
  formatRateDate,
  insuranceTypes,
  parseRate,
  rateField,
  rateForm,
  rateInput,
  rateNoteLimit,
  totalRate,
  validateRateForm,
  type InsuranceRate,
} from './insurance-rates';
import {
  deleteInsuranceRate,
  getInsuranceRate,
  InsuranceRateError,
  saveInsuranceRate,
} from './insurance-rates.service';

const props = defineProps<{
  mode: 'create' | 'edit' | 'view' | 'delete';
  id?: number;
}>();
const emit = defineEmits<{ close: []; changed: [message: string] }>();
const titles = {
  create: 'Thêm cấu hình tỷ lệ đóng',
  edit: 'Sửa cấu hình tỷ lệ đóng',
  view: 'Chi tiết cấu hình tỷ lệ đóng',
  delete: 'Xóa cấu hình tỷ lệ đóng',
};
const editing = computed(() => props.mode === 'create' || props.mode === 'edit');
const record = ref<InsuranceRate>();
const form = ref(rateForm());
const formElement = ref<HTMLFormElement>();
const submitted = ref(false);
const errors = computed(() => (submitted.value ? validateRateForm(form.value) : {}));
const loading = ref(props.mode === 'view' || props.mode === 'edit');
const saving = ref(false);
const error = ref('');
const audit = computed(() =>
  record.value
    ? [
        { label: 'Tạo bởi', actor: record.value.createdBy, date: record.value.createdAt },
        { label: 'Cập nhật bởi', actor: record.value.updatedBy, date: record.value.updatedAt },
      ]
    : [],
);

async function load() {
  if (props.id === undefined) return;
  loading.value = true;
  error.value = '';
  try {
    record.value = await getInsuranceRate(props.id);
    form.value = rateForm(record.value);
  } catch (cause) {
    error.value =
      cause instanceof InsuranceRateError ? cause.message : 'Không thể tải chi tiết cấu hình.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (loading.value) void load();
});

async function submit() {
  if (saving.value || loading.value || (!editing.value && props.mode !== 'delete')) return;
  if (editing.value) {
    submitted.value = true;
    if (Object.keys(errors.value).length) {
      await nextTick();
      formElement.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
  }
  saving.value = true;
  error.value = '';
  try {
    if (props.mode === 'delete') {
      await deleteInsuranceRate(props.id!);
      emit('changed', 'Đã xóa cấu hình tỷ lệ đóng.');
    } else {
      await saveInsuranceRate(rateInput(form.value), props.id);
      emit(
        'changed',
        props.mode === 'create' ? 'Đã thêm cấu hình tỷ lệ đóng.' : 'Đã lưu thay đổi.',
      );
    }
  } catch (cause) {
    const fallback =
      props.mode === 'delete'
        ? 'Không thể xóa cấu hình tỷ lệ đóng. Vui lòng thử lại.'
        : 'Không thể lưu cấu hình tỷ lệ đóng. Vui lòng thử lại.';
    error.value = cause instanceof InsuranceRateError ? cause.message : fallback;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <AppDrawer
    :visible="true"
    :header="titles[mode]"
    :aria-label="titles[mode]"
    position="right"
    :style="{ width: mode === 'delete' ? '460px' : '800px', maxWidth: '100vw' }"
    :dismissable="!saving"
    :close-on-escape="!saving"
    :show-close-icon="!saving"
    @update:visible="!$event && !saving && emit('close')"
  >
    <p
      v-if="loading"
      class="insurance-state"
      role="status"
    >
      <i
        class="pi pi-spin pi-spinner"
        aria-hidden="true"
      /> Đang tải cấu hình…
    </p>
    <div
      v-else-if="mode !== 'create' && mode !== 'delete' && !record"
      class="insurance-state"
    >
      <p role="alert">
        {{ error }}
      </p>
      <AppButton
        label="Thử lại"
        icon="pi pi-refresh"
        outlined
        @click="load"
      />
    </div>
    <form
      v-else
      ref="formElement"
      class="rate-form"
      novalidate
      @submit.prevent="submit"
    >
      <fieldset
        class="rate-form-content"
        :disabled="saving"
      >
        <legend class="sr-only">
          {{ titles[mode] }}
        </legend>
        <template v-if="mode === 'delete'">
          <p>
            Bạn có muốn xóa cấu hình <strong>#{{ id }}</strong>?
          </p>
          <p class="rate-muted">
            Thao tác này sẽ xóa cấu hình khỏi danh sách tỷ lệ đóng.
          </p>
        </template>
        <template v-else>
          <p class="rate-muted">
            <template v-if="editing">
              Nhập tỷ lệ theo phần trăm. Ví dụ, nhập 17,5 cho tỷ lệ 17,5%.
            </template>
            <template v-else>
              Cấu hình #{{ id }}
            </template>
          </p>
          <section
            class="rate-period"
            aria-labelledby="rate-period-title"
          >
            <h3 id="rate-period-title">
              Thời gian và trạng thái áp dụng
            </h3>
            <div class="rate-period-fields">
              <div>
                <label for="rate-start">Từ ngày <span
                  v-if="editing"
                  aria-hidden="true"
                >*</span></label>
                <input
                  v-if="editing"
                  id="rate-start"
                  v-model="form.tuNgay"
                  type="date"
                  required
                  :aria-invalid="!!errors.tuNgay"
                  :aria-describedby="errors.tuNgay ? 'rate-start-error' : undefined"
                >
                <strong v-else>{{ formatRateDate(form.tuNgay) }}</strong>
                <small
                  v-if="errors.tuNgay"
                  id="rate-start-error"
                  class="rate-error"
                >{{
                  errors.tuNgay
                }}</small>
              </div>
              <div>
                <label for="rate-end">Đến ngày</label>
                <input
                  v-if="editing"
                  id="rate-end"
                  v-model="form.denNgay"
                  type="date"
                  :min="form.tuNgay || undefined"
                  :aria-invalid="!!errors.denNgay"
                  :aria-describedby="errors.denNgay ? 'rate-end-error' : 'rate-end-hint'"
                >
                <strong v-else>{{
                  form.denNgay ? formatRateDate(form.denNgay) : 'Không giới hạn'
                }}</strong>
                <small
                  v-if="errors.denNgay"
                  id="rate-end-error"
                  class="rate-error"
                >{{
                  errors.denNgay
                }}</small>
                <small
                  v-else-if="editing"
                  id="rate-end-hint"
                  class="rate-muted"
                >Có thể để trống.</small>
              </div>
            </div>
            <label
              v-if="editing"
              class="rate-checkbox"
            >
              <input
                v-model="form.apDung"
                type="checkbox"
              >
              Áp dụng cấu hình
            </label>
            <span
              v-else
              class="rate-badge"
              :class="{ 'is-applied': form.apDung }"
            >
              {{ form.apDung ? 'Áp dụng' : 'Không áp dụng' }}
            </span>
          </section>

          <div class="rate-breakdown">
            <table
              v-for="group in contributionGroups"
              :key="group.code"
              class="rate-group-table"
            >
              <caption>
                <i
                  :class="['pi', group.icon]"
                  aria-hidden="true"
                />
                {{
                  group.label
                }}
              </caption>
              <thead>
                <tr>
                  <th scope="col">
                    Loại bảo hiểm
                  </th>
                  <th scope="col">
                    Tỷ lệ (%)
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="insurance in insuranceTypes"
                  :key="insurance.code"
                >
                  <th scope="row">
                    <span>{{ insurance.code }}</span>
                    <small>{{ insurance.label }}</small>
                  </th>
                  <td
                    v-for="field in [rateField(group.code, insurance.code)]"
                    :key="field"
                  >
                    <template v-if="editing">
                      <input
                        v-model="form[field]"
                        type="text"
                        inputmode="decimal"
                        autocomplete="off"
                        placeholder="0,00"
                        required
                        :aria-label="`${insurance.label} · ${group.label} (%)`"
                        :aria-invalid="!!errors[field]"
                        :aria-describedby="errors[field] ? field + '-error' : undefined"
                      >
                      <small
                        v-if="errors[field]"
                        :id="field + '-error'"
                        class="rate-error"
                      >
                        {{ errors[field] }}
                      </small>
                    </template>
                    <span v-else>{{ formatRate(parseRate(form[field])) }}</span>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">
                    Tổng {{ group.label.toLowerCase() }}
                  </th>
                  <td>{{ formatRate(totalRate(form, group.code)) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div class="rate-grand-total">
            <div>
              <strong>Tổng tỷ lệ đóng</strong>
              <small>Doanh nghiệp và người lao động</small>
            </div>
            <output aria-live="polite">{{ formatRate(totalRate(form, 'DN', 'NLD')) }}</output>
          </div>

          <div class="rate-note-field">
            <label for="rate-note">Ghi chú</label>
            <textarea
              v-if="editing"
              id="rate-note"
              v-model="form.ghiChu"
              rows="3"
              :maxlength="rateNoteLimit"
              :aria-invalid="!!errors.ghiChu"
              :aria-describedby="errors.ghiChu ? 'rate-note-error' : 'rate-note-count'"
              placeholder="Thêm ghi chú cho cấu hình này"
            />
            <small
              v-if="errors.ghiChu"
              id="rate-note-error"
              class="rate-error"
            >{{
              errors.ghiChu
            }}</small>
            <small
              v-else-if="editing"
              id="rate-note-count"
              class="rate-muted"
            >
              {{ form.ghiChu?.length || 0 }}/{{ rateNoteLimit }} ký tự
            </small>
            <p v-else>
              {{ form.ghiChu || '—' }}
            </p>
          </div>
          <dl
            v-if="!editing"
            class="rate-audit"
          >
            <div
              v-for="entry in audit"
              :key="entry.label"
            >
              <dt>{{ entry.label }}</dt>
              <dd>
                {{ entry.actor || '—'
                }}<template v-if="entry.date">
                  · {{ formatRateDate(entry.date.slice(0, 10)) }}
                </template>
              </dd>
            </div>
          </dl>
        </template>
      </fieldset>

      <div class="rate-form-actions">
        <p
          v-if="error"
          role="alert"
          class="rate-error"
        >
          {{ error }}
        </p>
        <div>
          <AppButton
            type="button"
            :label="mode === 'view' ? 'Đóng' : 'Hủy'"
            severity="secondary"
            outlined
            :disabled="saving"
            @click="emit('close')"
          />
          <AppButton
            v-if="mode !== 'view'"
            type="submit"
            :label="mode === 'delete' ? 'Xóa cấu hình' : 'Lưu cấu hình'"
            :icon="mode === 'delete' ? 'pi pi-trash' : 'pi pi-check'"
            :severity="mode === 'delete' ? 'danger' : undefined"
            :loading="saving"
          />
        </div>
      </div>
    </form>
  </AppDrawer>
</template>
