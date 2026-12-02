<script setup lang="ts">
import type { EmployeeDecision } from '@/types/employee-decision';
import { decisionStatusLabels } from './decision-domain';
defineProps<{ decision: EmployeeDecision }>();
</script>
<template>
  <div class="ed-stack">
    <div class="ed-note">
      <strong>{{ decision.apiStatus }} · {{ decisionStatusLabels[decision.status] }}</strong>
      <p>01 Nháp → 02 Chờ phê duyệt → 04 Đã duyệt → 05 Ban hành.</p>
      <p>03 Điều chỉnh: cho phép sửa và gửi lại. 99 Hủy: kết thúc xử lý.</p>
    </div>
    <p class="text-body-sm">
      Phase hiện tại chưa lưu các bước/người phê duyệt và chưa chạy áp dụng nhân sự.
    </p>
  </div>
</template>
