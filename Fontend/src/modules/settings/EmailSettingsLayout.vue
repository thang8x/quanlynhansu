<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import './settings.css';
const { t } = useI18n();
</script>
<template>
  <section class="settings-workspace">
    <nav class="settings-breadcrumb" :aria-label="t('emailSettings.breadcrumb')"><RouterLink to="/settings">{{ t('emailSettings.settings') }}</RouterLink><i class="pi pi-angle-right" aria-hidden="true" /><span aria-current="page">{{ t('emailSettings.email') }}</span></nav>
    <header class="settings-heading"><span class="settings-eyebrow"><i class="pi pi-envelope" aria-hidden="true" />{{ t('emailSettings.settings') }}</span><h1>{{ t('emailSettings.emailTitle') }}</h1><p>{{ t('emailSettings.emailDescription') }}</p></header>
    <div class="email-settings-layout">
      <aside class="email-settings-nav"><small>{{ t('emailSettings.navigation') }}</small>
        <nav :aria-label="t('emailSettings.navigation')">
          <RouterLink to="/settings/email/config"><i class="pi pi-sliders-h" aria-hidden="true" /><span><strong>{{ t('emailSettings.config') }}</strong><small>{{ t('emailSettings.configNavDescription') }}</small></span><i class="pi pi-chevron-right" aria-hidden="true" /></RouterLink>
          <RouterLink to="/settings/email/templates"><i class="pi pi-file-edit" aria-hidden="true" /><span><strong>{{ t('emailSettings.templates') }}</strong><small>{{ t('emailSettings.templatesNavDescription') }}</small></span><i class="pi pi-chevron-right" aria-hidden="true" /></RouterLink>
        </nav>
      </aside>
      <div class="email-settings-main"><RouterView /></div>
    </div>
  </section>
</template>
