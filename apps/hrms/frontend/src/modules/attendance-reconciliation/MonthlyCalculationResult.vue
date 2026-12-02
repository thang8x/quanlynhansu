<script setup lang="ts">
import type { AttendanceCalculationOutput } from './monthly-calculation.service';

defineProps<{ result: AttendanceCalculationOutput | null; message: string; success: boolean }>();
</script>

<template>
  <p class="rc-banner" :class="success ? 'rc-text-success' : 'rc-error'" :role="success ? 'status' : 'alert'">
    {{ message }}<template v-if="result"> · Mã kết quả: {{ result.result }}</template>
  </p>
</template>
