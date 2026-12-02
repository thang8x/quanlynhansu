<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import './settings.css';
const { t } = useI18n();
</script>
<template>
  <section class="settings-workspace">
    <nav class="settings-breadcrumb" :aria-label="t('emailSettings.breadcrumb')"><RouterLink to="/dashboard">{{ t('dashboard') }}</RouterLink><i class="pi pi-angle-right" aria-hidden="true" /><span aria-current="page">{{ t('emailSettings.settings') }}</span></nav>
    <header class="settings-heading"><span class="settings-eyebrow"><i class="pi pi-cog" aria-hidden="true" />{{ t('emailSettings.system') }}</span><h1>{{ t('emailSettings.settings') }}</h1><p>{{ t('emailSettings.homeDescription') }}</p></header>
    <div class="settings-card-grid">
      <RouterLink to="/settings/email" class="settings-feature-card">
        <span class="settings-feature-icon"><i class="pi pi-envelope" aria-hidden="true" /></span>
        <div><h2>{{ t('emailSettings.email') }}</h2><p>{{ t('emailSettings.cardDescription') }}</p><span class="settings-card-topics">{{ t('emailSettings.config') }}<span aria-hidden="true"> · </span>{{ t('emailSettings.templates') }}</span></div>
        <span class="settings-card-link">{{ t('emailSettings.open') }}<i class="pi pi-arrow-right" aria-hidden="true" /></span>
      </RouterLink>
    </div>
  </section>
</template>
