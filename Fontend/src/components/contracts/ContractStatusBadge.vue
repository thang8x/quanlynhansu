<script setup lang="ts">
import { computed } from 'vue';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import { contractStatusLabel, normalizeContractStatus } from '@/utils/contract';
const props = defineProps<{ status?: string | null; label?: string | null }>();
const severity = computed(
  () =>
    ({
      DRAFT: 'secondary',
      PENDING: 'warning',
      SIGNED: 'info',
      ACTIVE: 'success',
      EXP: 'danger',
      UNACTIVE: 'secondary',
    })[normalizeContractStatus(props.status) || 'DRAFT'],
);
</script>
<template>
  <AppStatusBadge
    :label="status ? contractStatusLabel(status, label) : 'Chưa có HĐ hiệu lực'"
    :severity="severity"
  />
</template>
