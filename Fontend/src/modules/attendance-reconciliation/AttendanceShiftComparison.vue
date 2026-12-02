<script setup lang="ts">
import { computed } from 'vue';
import type { AttendanceDayDetail } from './phase-one.service';

const props = defineProps<{ detail: AttendanceDayDetail }>();
const times = computed(() => [
  {
    label: 'Giờ vào',
    scheduled: props.detail.gioBatDauCa,
    actual: props.detail.ngayGioVaoThucTe,
  },
  {
    label: 'Giờ ra',
    scheduled: props.detail.gioKetThucCa,
    actual: props.detail.ngayGioRaThucTe,
  },
]);
</script>

<template>
  <section class="phase-one-detail-group">
    <h3 id="phase-one-time-heading">
      <i class="pi pi-clock" aria-hidden="true" /> Giờ theo ca và giờ thực tế
    </h3>
    <table class="phase-one-detail-table phase-one-time-table" aria-labelledby="phase-one-time-heading">
      <thead>
        <tr>
          <th scope="col">Mốc giờ</th>
          <th scope="col">Theo ca</th>
          <th scope="col">Thực tế</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="time in times" :key="time.label">
          <th scope="row">{{ time.label }}</th>
          <td>{{ time.scheduled || '—' }}</td>
          <td>{{ time.actual || '—' }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
