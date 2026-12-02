<script setup lang="ts">
import AppDialog from '@/components/common/AppDialog.vue';
import AppButton from '@/components/common/AppButton.vue';
import type { EmployeeDecision } from '@/types/employee-decision';
import { decisionDate } from './decision-domain';
defineProps<{ visible: boolean; decision: EmployeeDecision }>();
const emit = defineEmits<{ 'update:visible': [boolean] }>();
function print() {
  window.print();
}
</script>
<template>
  <AppDialog
    :visible="visible"
    modal
    append-to="self"
    header="Xem trước văn bản quyết định"
    :style="{ width: '780px', maxWidth: '95vw' }"
    @update:visible="emit('update:visible', $event)"
    ><article class="ed-preview ed-document-preview">
      <p style="text-align: center">
        <strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong><br />Độc lập — Tự do — Hạnh phúc
      </p>
      <h2 class="text-headline-md mt-3" style="text-align: center">QUYẾT ĐỊNH</h2>
      <p>Số: {{ decision.officialCode || decision.code }}</p>
      <p>
        <strong>{{ decision.title }}</strong>
      </p>
      <p>{{ decision.content }}</p>
      <p>Lý do: {{ decision.reason }}</p>
      <p>
        Ngày quyết định: {{ decisionDate(decision.date) }}<br />Ngày hiệu lực chung:
        {{ decisionDate(decision.effectiveDate) }}<br />Nhân sự áp dụng:
        {{ decision.changes.map((row) => row.employeeId).join(', ') }}
      </p>
      <p>Người ký: {{ decision.signer || 'Chưa ký' }}</p>
      <p class="text-body-sm text-light-on-surface-variant">
        BẢN XEM TRƯỚC — Chưa có tệp ký số đính kèm.
      </p>
    </article>
    <div class="ed-actions mt-3" style="justify-content: flex-end">
      <AppButton unstyled class="ed-secondary" @click="emit('update:visible', false)"
        >Đóng</AppButton
      ><AppButton unstyled class="ed-primary" @click="print"
        >In / Lưu PDF bằng trình duyệt</AppButton
      >
    </div></AppDialog
  >
</template>
