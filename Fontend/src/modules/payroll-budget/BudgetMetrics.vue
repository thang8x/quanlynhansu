<script setup lang="ts">
import { computed } from 'vue';
import { money, totals, type BudgetVersion } from './budget';
const props = defineProps<{ version?: BudgetVersion }>();
const summary = computed(() => totals(props.version?.employees || []));
const items = computed(() => [
  {
    label: 'Tổng chi phí doanh nghiệp',
    value: money(summary.value.total),
    primary: true,
    icon: 'pi-wallet',
  },
  { label: 'Lương cơ bản dự kiến', value: money(summary.value.base), icon: 'pi-money-bill' },
  { label: 'Phụ cấp đã duyệt', value: money(summary.value.allowance), icon: 'pi-plus-circle' },
  { label: 'BHXH doanh nghiệp', value: money(summary.value.insurance), icon: 'pi-shield' },
  { label: 'Chi phí biến động', value: money(summary.value.variable), icon: 'pi-sliders-h' },
  {
    label: 'Nhân sự trong dự toán',
    value: String(props.version?.employees.length || 0),
    icon: 'pi-users',
  },
]);
</script>
<template>
  <section class="pb-metrics" aria-label="Chi phí dự kiến của kỳ">
    <article
      v-for="item in items"
      :key="item.label"
      class="pb-metric"
      :class="{ primary: item.primary }"
    >
      <div>
        <span>{{ item.label }}</span
        ><strong>{{ !version?.calculated ? '—' : item.value }}</strong>
      </div>
      <i :class="['pi', item.icon]" aria-hidden="true" />
    </article>
  </section>
  <p v-if="version?.calculated" class="pb-caption">
    Thu nhập nhân viên dự kiến: <strong>{{ money(summary.income) }}</strong
    >. Tổng chi phí doanh nghiệp bao gồm phần BHXH doanh nghiệp chịu; không cộng thêm BHXH người lao
    động hoặc thuế TNCN khấu trừ.
  </p>
</template>
