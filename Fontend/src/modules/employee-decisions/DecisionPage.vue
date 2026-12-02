<script setup lang="ts">
import { getApiErrorMessage } from '@/utils/error-message';
import { onMounted } from 'vue';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import './employee-decisions.css';
defineProps<{ title: string; subtitle?: string; screen: string }>();
async function reload() {
  try {
    await service.loadList();
  } catch {
    /* Error state is shown above. */
  }
}
onMounted(reload);
</script>
<template>
  <section class="employee-decisions">
    <nav class="ed-breadcrumb" aria-label="Đường dẫn">
      <RouterLink to="/people">Nhân sự</RouterLink><span>›</span
      ><RouterLink :to="{ name: 'decision-dashboard' }">Điều chuyển & quyết định</RouterLink
      ><span>›</span><span>{{ screen }}</span>
    </nav>
    <p v-if="service.loading.value" class="ed-note" role="status">Đang tải quyết định...</p>
    <div v-if="service.error.value" class="ed-error" role="alert">
      {{ getApiErrorMessage(service.error.value) }}<button class="ed-secondary" @click="reload">Tải lại</button>
    </div>
    <header class="ed-heading">
      <div>
        <h1 class="font-headline text-headline-lg">{{ title }}</h1>
        <p v-if="subtitle" class="font-body text-body-md text-light-on-surface-variant mt-1">
          {{ subtitle }}
        </p>
      </div>
      <div class="ed-actions"><slot name="actions" /></div>
    </header>
    <slot />
  </section>
</template>
