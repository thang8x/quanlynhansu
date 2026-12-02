<script setup lang="ts">
import { computed } from 'vue';
import type { ContractDistribution } from '@/types/contract-api';
const props = defineProps<{
  items: ContractDistribution[];
  variant: 'donut' | 'bars';
  label: string;
}>();
const emit = defineEmits<{ select: [code: string] }>();
const colors = ['#1683df', '#20a486', '#f2a641', '#8b77d9', '#df718b', '#49a8ba', '#8394a8'];
const total = computed(() => props.items.reduce((sum, item) => sum + item.soLuong, 0));
const maximum = computed(() => Math.max(1, ...props.items.map((item) => item.soLuong)));
const rows = computed(() => {
  let offset = 0;
  const circumference = 2 * Math.PI * 76;
  return props.items.map((item, index) => {
    const share = total.value ? item.soLuong / total.value : 0;
    const row = {
      ...item,
      color: colors[index % colors.length],
      percent: share * 100,
      arc: share * circumference,
      offset: offset * circumference,
    };
    offset += share;
    return row;
  });
});
const selectable = (code: string) => !!code && !code.startsWith('__');
</script>
<template>
  <div v-if="!items.length || !total" class="chart-empty" role="status">
    <i class="pi pi-chart-bar" aria-hidden="true" />
    <p>Chưa có dữ liệu hợp đồng để thống kê.</p>
  </div>
  <div v-else-if="variant === 'donut'" class="donut-layout">
    <svg
      viewBox="0 0 220 220"
      role="img"
      :aria-label="label + ': ' + total + ' hợp đồng'"
      class="donut-chart"
    >
      <circle
        cx="110"
        cy="110"
        r="76"
        fill="none"
        stroke="var(--p-surface-100)"
        stroke-width="25"
      />
      <circle
        v-for="row in rows"
        :key="row.ma"
        cx="110"
        cy="110"
        r="76"
        fill="none"
        :stroke="row.color"
        stroke-width="25"
        :stroke-dasharray="row.arc + ' ' + (2 * Math.PI * 76 - row.arc)"
        :stroke-dashoffset="-row.offset"
        transform="rotate(-90 110 110)"
      >
        <title>{{ row.ten }}: {{ row.soLuong }} hợp đồng ({{ row.percent.toFixed(1) }}%)</title>
      </circle>
      <text x="110" y="108" class="donut-total">{{ total.toLocaleString('vi-VN') }}</text>
      <text x="110" y="131" class="donut-caption">hợp đồng</text>
    </svg>
    <div class="chart-legend">
      <button
        v-for="row in rows"
        :key="row.ma"
        type="button"
        class="legend-row"
        :disabled="!selectable(row.ma)"
        :title="
          row.ten +
          ': ' +
          row.soLuong +
          ' hợp đồng · ' +
          row.dangHieuLuc +
          ' hiệu lực · ' +
          row.choKy +
          ' chờ ký'
        "
        @click="emit('select', row.ma)"
      >
        <span class="legend-dot" :style="{ background: row.color }" /><span class="legend-name"
          >{{ row.ten }}<small>{{ row.percent.toFixed(1) }}%</small></span
        ><strong>{{ row.soLuong.toLocaleString('vi-VN') }}</strong
        ><i v-if="selectable(row.ma)" class="pi pi-arrow-up-right" aria-hidden="true" />
      </button>
    </div>
  </div>
  <div v-else class="bars-chart" role="group" :aria-label="label">
    <div class="bar-scale">
      <span>Số lượng hợp đồng</span><span>{{ maximum.toLocaleString('vi-VN') }}</span>
    </div>
    <div class="contract-bar-rows">
      <button
        v-for="row in rows"
        :key="row.ma"
        type="button"
        class="contract-bar-row"
        :disabled="!selectable(row.ma)"
        :title="
          row.ten +
          ': ' +
          row.soLuong +
          ' hợp đồng · ' +
          row.dangHieuLuc +
          ' hiệu lực · ' +
          row.choKy +
          ' chờ ký'
        "
        @click="emit('select', row.ma)"
      >
        <span class="bar-heading"
          ><span>{{ row.ten }}</span
          ><strong>{{ row.soLuong.toLocaleString('vi-VN') }}</strong></span
        ><span class="bar-track"
          ><span :style="{ width: (row.soLuong / maximum) * 100 + '%', background: row.color }"
        /></span>
      </button>
    </div>
  </div>
</template>
<style scoped>
.chart-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 245px;
  color: var(--p-surface-400);
  gap: 12px;
}
.chart-empty > i {
  font-size: 30px;
}
.chart-empty p {
  font-size: 12px;
  margin: 0;
}
.donut-layout {
  display: grid;
  grid-template-columns: minmax(160px, 220px) minmax(0, 1fr);
  align-items: center;
  gap: 22px;
  min-height: 260px;
}
.donut-chart {
  width: 100%;
  max-height: 240px;
}
.donut-total {
  text-anchor: middle;
  font-size: 31px;
  fill: var(--p-surface-800);
  font-weight: 600;
}
.donut-caption {
  text-anchor: middle;
  font-size: 12px;
  fill: var(--p-surface-500);
}
.chart-legend {
  display: grid;
  gap: 5px;
  max-height: 270px;
  overflow-y: auto;
}
.legend-row {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  background: transparent;
  padding: 9px 7px;
  text-align: left;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  border-radius: 7px;
  color: var(--p-surface-700);
}
.legend-row:hover:enabled,
.contract-bar-row:hover:enabled {
  background: var(--p-surface-50);
}
.legend-row:disabled,
.contract-bar-row:disabled {
  cursor: default;
}
.legend-dot {
  width: 9px;
  height: 9px;
  flex-shrink: 0;
  border-radius: 50%;
}
.legend-name {
  flex: 1;
  line-height: 1.5;
}
.legend-name small {
  display: block;
  font-size: 10px;
  color: var(--p-surface-400);
  margin-top: 3px;
}
.legend-row strong {
  font-variant-numeric: tabular-nums;
}
.legend-row i {
  font-size: 10px;
  color: var(--p-surface-400);
}
.bars-chart {
  min-height: 260px;
}
.bar-scale {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--p-surface-400);
  margin: 5px 0 12px;
}
.contract-bar-rows {
  display: grid;
  gap: 10px;
  max-height: 260px;
  overflow-y: auto;
  padding-right: 5px;
}
.contract-bar-row {
  display: grid;
  gap: 8px;
  width: 100%;
  background: transparent;
  border: 0;
  padding: 6px 2px;
  text-align: left;
  font: inherit;
  font-size: 12px;
  color: var(--p-surface-600);
  cursor: pointer;
  border-radius: 5px;
}
.bar-heading {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  line-height: 1.5;
}
.bar-heading strong {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--p-surface-800);
}
.bar-track {
  display: block;
  height: 9px;
  border-radius: 4px;
  background: var(--p-surface-100);
  overflow: hidden;
}
.bar-track > span {
  display: block;
  height: 100%;
  border-radius: 4px;
  min-width: 2px;
}
@media (max-width: 520px) {
  .donut-layout {
    grid-template-columns: 1fr;
    gap: 5px;
  }
  .donut-chart {
    max-height: 180px;
  }
  .chart-legend {
    max-height: 220px;
  }
}
</style>
