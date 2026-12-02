<script setup lang="ts">
import { useRoute } from 'vue-router';
import AppStatusBadge from '@/components/common/AppStatusBadge.vue';
import './budget.css';
defineProps<{ title: string; screen: string; subtitle?: string }>();
const route = useRoute();
const pages = [
  { name: 'budget-dashboard', label: 'Tổng quan', icon: 'pi-th-large' },
  { name: 'budget-list', label: 'Dự toán tháng', icon: 'pi-folder-open' },
  { name: 'budget-reports', label: 'Báo cáo & thực tế', icon: 'pi-chart-bar' },
];
</script>
<template>
  <section class="pb-page">
    <nav class="pb-breadcrumb" aria-label="Đường dẫn">
      <span>Tài chính</span><i class="pi pi-angle-right" aria-hidden="true" />
      <RouterLink :to="{ name: 'budget-dashboard' }">Dự toán lương</RouterLink>
      <i class="pi pi-angle-right" aria-hidden="true" /><span>{{ screen }}</span>
    </nav>
    <header class="pb-heading">
      <div>
        <p class="pb-eyebrow">QUẢN LÝ NGÂN SÁCH NHÂN SỰ</p>
        <h1>{{ title }}</h1>
        <p>{{ subtitle || 'Một hồ sơ dự toán toàn khách sạn cho mỗi chu kỳ tháng.' }}</p>
      </div>
      <div class="pb-toolbar"><slot name="actions" /></div>
    </header>
    <div class="pb-demo" role="note">
      <AppStatusBadge label="Prototype" severity="info" />
      <span
        >Dữ liệu minh họa · Thay đổi chỉ lưu trên trình duyệt, không ghi vào hệ thống thật.</span
      >
    </div>
    <nav class="pb-navigation" aria-label="Dự toán lương">
      <RouterLink
        v-for="page in pages"
        :key="page.name"
        :to="{ name: page.name, query: route.query.period ? { period: route.query.period } : {} }"
        :class="{ active: route.name === page.name }"
      >
        <i :class="['pi', page.icon]" aria-hidden="true" />{{ page.label }}
      </RouterLink>
    </nav>
    <slot />
  </section>
</template>
