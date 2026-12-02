<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import Dialog from 'primevue/dialog';
import InputNumber from 'primevue/inputnumber';
import AppButton from '@/components/common/AppButton.vue';
import { getApiErrorMessage } from '@/utils/error-message';
import {
  getServiceChargeConfig,
  saveServiceChargeConfig,
  type ServiceChargeConfig,
} from '@/services/modules/service-charge.service';

const props = defineProps<{
  visible: boolean;
  payrollId: string | number;
  period: string;
  editable: boolean;
}>();
const emit = defineEmits<{
  'update:visible': [value: boolean];
  saved: [config: ServiceChargeConfig];
}>();
const config = ref<ServiceChargeConfig | null>(null);
const previousFund = ref<number | null>(null);
const currentFund = ref<number | null>(null);
const loading = ref(false);
const saving = ref(false);
const loaded = ref(false);
const error = ref('');
const locked = computed(() => config.value?.trangThai === 'COMPLETE');
const writable = computed(
  () => props.editable && loaded.value && !loading.value && !saving.value && !locked.value,
);
const statusLabel = computed(() =>
  config.value
    ? { TEMPORATE: 'Tạm tính', FIXING: 'Đang điều chỉnh', COMPLETE: 'Hoàn tất' }[
        config.value.trangThai
      ]
    : 'Thiết lập mới',
);
let request: AbortController | undefined;
let version = 0;

async function load() {
  request?.abort();
  const controller = new AbortController();
  request = controller;
  const current = ++version;
  loaded.value = false;
  loading.value = true;
  error.value = '';
  config.value = null;
  previousFund.value = null;
  currentFund.value = null;
  try {
    const saved = await getServiceChargeConfig(props.payrollId, controller.signal);
    if (current !== version) return;
    config.value = saved;
    previousFund.value = saved?.quyScThangTruoc ?? null;
    currentFund.value = saved?.quyScThang ?? null;
    loaded.value = true;
  } catch (cause) {
    if (current === version) error.value = getApiErrorMessage(cause);
  } finally {
    if (current === version) loading.value = false;
  }
}
watch(
  [() => props.visible, () => props.payrollId],
  ([visible]) => {
    // Hủy phản hồi cũ khi đóng hoặc chuyển kỳ để không đưa dữ liệu sang kỳ khác.
    if (visible) void load();
    else {
      request?.abort();
      version += 1;
      loaded.value = false;
    }
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  request?.abort();
  version += 1;
});

async function save() {
  if (!writable.value) return;
  const current = version;
  const payrollId = props.payrollId;
  saving.value = true;
  error.value = '';
  try {
    const saved = await saveServiceChargeConfig(config.value?.id ?? null, {
      kyLuong: payrollId,
      quyScThangTruoc: previousFund.value,
      quyScThang: currentFund.value,
    });
    if (current !== version) return;
    config.value = saved;
    emit('saved', saved);
    emit('update:visible', false);
  } catch (cause) {
    if (current === version) error.value = getApiErrorMessage(cause);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Thiết lập phí phục vụ trong kỳ"
    class="svc-setup-dialog"
    :style="{ width: '580px', maxWidth: 'calc(100vw - 24px)' }"
    :closable="!saving"
    :close-on-escape="!saving"
    :draggable="false"
    @update:visible="emit('update:visible', $event)"
  >
    <form
      id="service-charge-setup"
      class="svc-setup"
      :aria-busy="loading || saving"
      @submit.prevent="save"
    >
      <div class="svc-setup-hero">
        <span class="svc-setup-icon"><i
          class="pi pi-wallet"
          aria-hidden="true"
        /></span>
        <div>
          <p>QUỸ PHÍ PHỤC VỤ</p>
          <h3>Kỳ {{ period.split('-').reverse().join('/') }}</h3>
        </div>
        <span
          v-if="loaded"
          class="svc-setup-status"
          :class="{ complete: locked }"
        >{{
          statusLabel
        }}</span>
      </div>
      <p class="svc-setup-intro">
        Quản lý quỹ chuyển từ kỳ trước và quỹ phí phục vụ của kỳ lương hiện tại.
      </p>
      <div
        v-if="loading"
        class="svc-setup-loading"
        role="status"
      >
        <i
          class="pi pi-spin pi-spinner"
          aria-hidden="true"
        /> Đang tải thiết lập…
      </div>
      <div
        v-if="error"
        class="svc-setup-error"
        role="alert"
      >
        <span>{{ error }}</span>
        <AppButton
          v-if="!loaded && !loading"
          type="button"
          label="Thử lại"
          text
          @click="load"
        />
      </div>
      <template v-if="loaded">
        <div class="svc-setup-fields">
          <label for="svc-previous-fund"><span>Quỹ kỳ trước chuyển sang <small>VND</small></span>
            <InputNumber
              v-model="previousFund"
              input-id="svc-previous-fund"
              locale="vi-VN"
              :max-fraction-digits="2"
              :min="-9999999999.99"
              :max="9999999999.99"
              placeholder="Chưa thiết lập"
              :disabled="!writable"
              fluid
            />
            <em>Phần quỹ phí phục vụ còn lại từ kỳ trước.</em>
          </label>
          <label for="svc-current-fund"><span>Quỹ phí phục vụ trong kỳ <small>VND</small></span>
            <InputNumber
              v-model="currentFund"
              input-id="svc-current-fund"
              locale="vi-VN"
              :max-fraction-digits="2"
              :min="-9999999999.99"
              :max="9999999999.99"
              placeholder="Chưa thiết lập"
              :disabled="!writable"
              fluid
            />
            <em>Quỹ phí phục vụ được ghi nhận cho kỳ này.</em>
          </label>
        </div>
        <p class="svc-setup-hint">
          <i
            :class="locked ? 'pi pi-lock' : 'pi pi-info-circle'"
            aria-hidden="true"
          />
          {{
            locked
              ? 'Cấu hình đã hoàn tất và được khóa chỉnh sửa.'
              : 'Để trống nếu chưa xác định quỹ. Nhập 0 khi quỹ bằng không.'
          }}
        </p>
      </template>
    </form>
    <template #footer>
      <AppButton
        type="button"
        :label="locked ? 'Đóng' : 'Hủy'"
        severity="secondary"
        outlined
        :disabled="saving"
        @click="emit('update:visible', false)"
      />
      <AppButton
        v-if="!locked && editable"
        type="submit"
        form="service-charge-setup"
        :label="config ? 'Lưu thay đổi' : 'Lưu thiết lập'"
        icon="pi pi-check"
        :loading="saving"
        :disabled="!writable"
      />
    </template>
  </Dialog>
</template>

<style>
.svc-setup {
  display: grid;
  gap: 20px;
  color: #233e38;
}
.svc-setup-hero {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  background: linear-gradient(120deg, #edf8f3, #f7fafc);
  border: 1px solid #dcebe4;
  border-radius: 14px;
}
.svc-setup-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  flex-shrink: 0;
  color: #16745c;
  background: #dcefe6;
  border-radius: 12px;
  font-size: 21px;
}
.svc-setup-hero p {
  margin: 0 0 5px;
  font-size: 10px;
  letter-spacing: 0.1em;
  font-weight: 700;
  color: #547267;
}
.svc-setup-hero h3 {
  margin: 0;
  font-size: 20px;
}
.svc-setup-status {
  margin-left: auto;
  font-size: 12px;
  background: #fff;
  border: 1px solid #d6e5dd;
  color: #46705d;
  padding: 5px 9px;
  border-radius: 20px;
  white-space: nowrap;
}
.svc-setup-status.complete {
  background: #dcefe6;
}
.svc-setup-intro {
  margin: 0;
  color: #61736c;
  line-height: 1.6;
  font-size: 14px;
}
.svc-setup-fields {
  display: grid;
  gap: 22px;
}
.svc-setup-fields label {
  display: grid;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}
.svc-setup-fields label > span:first-child {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.svc-setup-fields small {
  color: #6e8078;
  font-size: 11px;
  background: #f1f5f3;
  padding: 3px 7px;
  border-radius: 5px;
}
.svc-setup-fields em {
  font-size: 12px;
  font-style: normal;
  font-weight: 400;
  color: #6c7d75;
}
.svc-setup-fields input {
  width: 100%;
  padding: 13px 14px;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}
.svc-setup-hint {
  display: flex;
  align-items: baseline;
  gap: 9px;
  margin: 0;
  padding: 12px;
  background: #f4f7f6;
  border-radius: 9px;
  font-size: 12px;
  color: #547064;
  line-height: 1.6;
}
.svc-setup-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #fff0ee;
  border: 1px solid #f5d4cd;
  color: #a03d30;
  padding: 12px;
  border-radius: 9px;
  font-size: 13px;
}
.svc-setup-loading {
  padding: 30px;
  text-align: center;
  color: #64776d;
}
@media (max-width: 480px) {
  .svc-setup-hero {
    flex-wrap: wrap;
  }
  .svc-setup-status {
    margin-left: 0;
  }
}
</style>
