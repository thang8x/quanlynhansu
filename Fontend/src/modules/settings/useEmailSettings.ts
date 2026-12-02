import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { getApiErrorMessage } from '@/utils/error-message';
import { EmailSettingsError } from './email-settings.service';

export function useEmailSettingsMessages() {
  const { t, te } = useI18n();
  const message = (error: unknown) => {
    const code = error instanceof EmailSettingsError ? error.code : '';
    return code && te(`emailSettings.errors.${code}`) ? t(`emailSettings.errors.${code}`) : getApiErrorMessage(error);
  };
  return { message };
}
export function useEmailUnsaved(dirty: Ref<boolean>, saving: Ref<boolean>) {
  const { t } = useI18n();
  const confirmDiscard = () => !saving.value && (!dirty.value || window.confirm(t('emailSettings.discard')));
  const unload = (event: BeforeUnloadEvent) => { if (dirty.value || saving.value) event.preventDefault(); };
  onBeforeRouteLeave(confirmDiscard);
  onBeforeRouteUpdate(confirmDiscard);
  onMounted(() => window.addEventListener('beforeunload', unload));
  onBeforeUnmount(() => window.removeEventListener('beforeunload', unload));
  return { confirmDiscard };
}
