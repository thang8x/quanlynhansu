<script setup lang="ts">
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import type { DecisionStatus } from '@/types/employee-decision';
import { decisionStatusLabels } from './decision-domain';
defineProps<{ status: DecisionStatus }>();
</script>
<template>
  <AppStatusBadge
    class="ed-status"
    :label="decisionStatusLabels[status]"
    :severity="
      status === 'Issued'
        ? 'success'
        : ['Rejected', 'Cancelled'].includes(status)
          ? 'danger'
          : status.startsWith('Pending')
            ? 'warning'
            : 'secondary'
    "
  />
</template>
