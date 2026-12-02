<script setup lang="ts">
withDefaults(
  defineProps<{
    value: boolean | number | string | null | undefined;
    trueLabel?: string;
    falseLabel?: string;
    trueTone?: 'positive' | 'negative';
    falseTone?: 'positive' | 'negative' | 'neutral';
  }>(),
  { trueLabel: 'Có', falseLabel: 'Không', trueTone: 'positive', falseTone: 'neutral' },
);
</script>

<template>
  <span v-if="typeof value !== 'boolean'">{{ value ?? '—' }}</span>
  <span
    v-else
    class="attendance-boolean-icon"
    :class="value ? `is-${trueTone}` : `is-${falseTone}`"
    role="img"
    :aria-label="value ? trueLabel : falseLabel"
    :title="value ? trueLabel : falseLabel"
  >
    <i :class="['pi', value ? 'pi-check-circle' : 'pi-minus-circle']" aria-hidden="true" />
  </span>
</template>

<style scoped>
.attendance-boolean-icon {
  display: inline-grid;
  width: 1.7rem;
  height: 1.7rem;
  place-items: center;
  border-radius: 50%;
  font-size: 1rem;
  cursor: help;
}
.attendance-boolean-icon.is-positive {
  color: #17613d;
  background: #e5f6ed;
}
.attendance-boolean-icon.is-negative {
  color: #922d26;
  background: #fde9e7;
}
.attendance-boolean-icon.is-neutral {
  color: #5d6470;
  background: #edf0f4;
}
</style>
