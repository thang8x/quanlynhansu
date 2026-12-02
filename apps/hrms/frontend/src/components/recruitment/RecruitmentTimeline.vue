<script setup lang="ts">
import { computed } from 'vue';
import type { RecruitmentRecord } from '@/types/recruitment';
import { recruitmentStatusLabels, recruitmentTimeline } from '@/utils/recruitment';
const props = defineProps<{ record?: RecruitmentRecord | null }>();
const steps = computed(() => recruitmentTimeline(props.record));
const date = (value: string) =>
  new Date(value.slice(0, 10) + 'T00:00:00').toLocaleDateString('vi-VN');
</script>
<template>
  <section class="recruitment-timeline" aria-label="Tiến trình hồ sơ tuyển dụng">
    <div class="timeline-heading">
      <h2>Tiến trình hồ sơ</h2>
      <span>{{ recruitmentStatusLabels[record?.trangThai || '1'] }}</span>
    </div>
    <ol>
      <li
        v-for="(step, i) in steps"
        :key="step.status"
        :class="{ current: step.current, complete: step.complete, stopped: step.stopped }"
        :aria-current="step.current ? 'step' : undefined"
      >
        <span class="marker"
          ><i v-if="step.complete" class="pi pi-check" aria-hidden="true" /><i
            v-else-if="step.stopped"
            class="pi pi-times"
            aria-hidden="true"
          /><template v-else>{{ i + 1 }}</template></span
        >
        <strong>{{ step.label }}</strong
        ><time v-if="step.date" :datetime="step.date">{{ date(step.date) }}</time
        ><small v-else>{{
          step.current ? 'Hiện tại' : step.complete ? 'Đã qua bước' : 'Chưa thực hiện'
        }}</small>
      </li>
    </ol>
  </section>
</template>
<style scoped>
.recruitment-timeline {
  padding: 20px;
  border: 1px solid var(--p-surface-200);
  border-radius: 12px;
  background: var(--p-surface-0);
}
.timeline-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
}
.timeline-heading h2 {
  margin: 0;
  font-size: 14px;
}
.timeline-heading > span {
  font-size: 12px;
  color: var(--p-primary-600);
}
ol {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
}
li {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  text-align: center;
  color: var(--p-surface-400);
  padding: 0 6px;
}
li:not(:last-child):after {
  content: '';
  position: absolute;
  top: 15px;
  left: calc(50% + 20px);
  right: calc(-50% + 20px);
  height: 2px;
  background: var(--p-surface-200);
}
li.complete:after {
  background: var(--p-primary-400);
}
.marker {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--p-surface-300);
  border-radius: 50%;
  background: var(--p-surface-0);
  font-size: 12px;
}
.marker i {
  font-size: 12px;
}
strong {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
}
time,
small {
  font-size: 11px;
}
.complete {
  color: var(--p-surface-600);
}
.complete .marker {
  background: var(--p-primary-500);
  border-color: var(--p-primary-500);
  color: white;
}
.current {
  color: var(--p-primary-700);
}
.current .marker {
  border: 2px solid var(--p-primary-500);
  background: var(--p-primary-50);
  box-shadow: 0 0 0 4px var(--p-primary-50);
}
.stopped {
  color: var(--p-red-600);
}
.stopped .marker {
  background: var(--p-red-50);
  border-color: var(--p-red-500);
}
@media (max-width: 480px) {
  ol {
    flex-direction: column;
    gap: 18px;
  }
  li {
    display: grid;
    grid-template-columns: 32px 1fr;
    text-align: left;
    column-gap: 14px;
    align-items: center;
  }
  .marker {
    grid-row: span 2;
  }
  li:not(:last-child):after {
    top: 38px;
    left: 21px;
    right: auto;
    width: 2px;
    height: 18px;
  }
  strong {
    grid-column: 2;
  }
  time,
  small {
    grid-column: 2;
  }
  .timeline-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
