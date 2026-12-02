<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Dialog from 'primevue/dialog';
import Tag from 'primevue/tag';
import AppButton from '@/components/common/AppButton.vue';
import { useToast } from '@/composables/useToast';
import { configDefaults, configInput, validateConfig, type EmailConfig, type EmailConfigInput, type ValidationErrors } from './email-settings.model';
import { deleteEmailConfig, loadEmailConfig, loadEmailConfigById, saveEmailConfig } from './email-settings.service';
import { useEmailSettingsMessages, useEmailUnsaved } from './useEmailSettings';

const { t } = useI18n();
const { message } = useEmailSettingsMessages();
const toast = useToast();
const configs = ref<EmailConfig[]>([]), editingConfig = ref<EmailConfig | null>(null), staged = ref<EmailConfigInput | null>(null);
const loaded = ref(false), loading = ref(false), saving = ref(false), detailLoading = ref(false), dialog = ref(false), error = ref('');
const form = reactive(configDefaults());
const formErrors = ref<ValidationErrors>({});
const baseline = ref('');
const formDirty = computed(() => dialog.value && JSON.stringify(form) !== baseline.value);
const dirty = computed(() => !!staged.value || formDirty.value);
const { confirmDiscard } = useEmailUnsaved(dirty, saving);
const operation = computed(() => editingConfig.value ? 'update' : 'insert');
const rows = computed(() => {
  if (!editingConfig.value && staged.value) return [{
    id: 'new',
    maKenh: 'EMAIL',
    provider: 'GMAIL_SMTP',
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    useStartTls: true,
    ...staged.value,
  }];
  return configs.value.map(config =>
    config.id === editingConfig.value?.id && staged.value ? { ...config, ...staged.value } : config,
  );
});
let sequence = 0, detailSequence = 0;
async function load() {
  const request = ++sequence;
  loading.value = true;
  error.value = '';
  try {
    const result = await loadEmailConfig();
    if (request !== sequence) return;
    configs.value = result;
    staged.value = null;
    loaded.value = true;
  } catch (e) { if (request === sequence) error.value = message(e); }
  finally { if (request === sequence) loading.value = false; }
}
function reload() { if (confirmDiscard()) { staged.value = null; void load(); } }
async function edit(config?: EmailConfig) {
  if (loading.value || saving.value || detailLoading.value || !loaded.value) return;
  const request = ++detailSequence;
  editingConfig.value = config || null;
  staged.value = null;
  Object.assign(form, config ? configInput(config) : configDefaults());
  baseline.value = JSON.stringify(form);
  formErrors.value = {};
  error.value = '';
  dialog.value = true;
  if (!config) return;
  detailLoading.value = true;
  try {
    const latest = await loadEmailConfigById(config.id);
    if (request !== detailSequence || !dialog.value) return;
    editingConfig.value = latest;
    Object.assign(form, configInput(latest));
    baseline.value = JSON.stringify(form);
  } catch (e) {
    if (request === detailSequence) error.value = message(e);
  } finally {
    if (request === detailSequence) detailLoading.value = false;
  }
}
function closeDialog() {
  if (saving.value || detailLoading.value || (formDirty.value && !window.confirm(t('emailSettings.discard')))) return;
  ++detailSequence;
  dialog.value = false;
}
function apply() {
  formErrors.value = validateConfig(form);
  if (Object.keys(formErrors.value).length) return;
  staged.value = { ...form, senderEmail: form.senderEmail.trim(), senderName: form.senderName?.trim() || null };
  dialog.value = false;
  error.value = '';
}
function undo() { if (!saving.value) staged.value = null; }
async function save() {
  if (!staged.value || saving.value || loading.value) return;
  saving.value = true;
  error.value = '';
  const inserting = !editingConfig.value;
  try {
    const result = await saveEmailConfig({ ...staged.value }, editingConfig.value?.id ?? null);
    const index = configs.value.findIndex(config => config.id === result.id);
    if (index < 0) configs.value.push(result);
    else configs.value.splice(index, 1, result);
    staged.value = null;
    editingConfig.value = null;
    toast.success(t(inserting ? 'emailSettings.configCreated' : 'emailSettings.configUpdated'));
  } catch (e) { error.value = message(e); }
  finally { saving.value = false; }
}
async function remove(config: EmailConfig) {
  if (saving.value || loading.value || detailLoading.value || staged.value) return;
  if (!window.confirm(t('emailSettings.confirmDeleteConfig', { email: config.senderEmail || config.id }))) return;
  saving.value = true;
  error.value = '';
  try {
    await deleteEmailConfig(config.id);
    configs.value = configs.value.filter(item => item.id !== config.id);
    toast.success(t('emailSettings.configDeleted'));
  } catch (e) { error.value = message(e); }
  finally { saving.value = false; }
}
onMounted(load);
onBeforeUnmount(() => { ++sequence; ++detailSequence; });
</script>

<template>
  <section class="email-settings-panel" :aria-busy="loading || saving">
    <header class="email-panel-heading"><div><h2>{{ t('emailSettings.config') }}</h2><p>{{ t('emailSettings.configDescription') }}</p></div>
      <div class="email-actions"><AppButton :label="t('refresh')" icon="pi pi-refresh" severity="secondary" outlined :disabled="loading || saving" @click="reload" /><AppButton v-if="loaded && !configs.length && !staged" :label="t('emailSettings.addConfig')" icon="pi pi-plus" :disabled="loading || saving" @click="edit()" /></div>
    </header>
    <p class="email-notice"><i class="pi pi-info-circle" aria-hidden="true" />{{ t('emailSettings.configScope') }}</p>
    <div v-if="error" class="email-error" role="alert">{{ error }}<AppButton v-if="!loaded" :label="t('refresh')" severity="secondary" outlined :disabled="loading" @click="load" /></div>
    <DataTable :value="rows" :loading="loading" data-key="id" scrollable class="email-data-table" :table-style="{ minWidth: '790px' }">
      <Column :header="t('emailSettings.fields.channel')" style="min-width: 130px"><template #body="{ data }"><div class="email-table-stack"><strong>EMAIL</strong><small>{{ data.provider }}</small></div></template></Column>
      <Column :header="t('emailSettings.fields.senderEmail')" style="min-width: 210px"><template #body="{ data }"><div class="email-table-stack"><strong>{{ data.senderName || '—' }}</strong><span>{{ data.senderEmail || '—' }}</span></div></template></Column>
      <Column :header="t('emailSettings.server')" style="min-width: 170px"><template #body="{ data }"><div class="email-table-stack"><span>{{ data.smtpHost || '—' }}:{{ data.smtpPort || '—' }}</span><small>{{ data.useStartTls ? 'STARTTLS' : t('emailSettings.disabled') }}</small></div></template></Column>
      <Column :header="t('emailSettings.delivery')" style="min-width: 170px"><template #body="{ data }"><div class="email-table-stack"><span>{{ t('emailSettings.batchValue', { count: data.batchSize }) }}</span><small>{{ t('emailSettings.retryValue', { count: data.maxRetry, delay: data.delayBetweenMessagesMs }) }}</small></div></template></Column>
      <Column :header="t('status')" style="min-width: 130px"><template #body="{ data }"><div class="email-table-stack"><Tag :value="t(data.isEnabled ? 'emailSettings.enabled' : 'emailSettings.disabled')" :severity="data.isEnabled ? 'success' : 'secondary'" /><Tag v-if="staged" :value="t(`emailSettings.operations.${operation}`)" severity="warn" /></div></template></Column>
      <Column :header="t('actions')" frozen align-frozen="right" style="min-width: 110px"><template #body="{ data }"><div class="email-row-actions"><AppButton icon="pi pi-pencil" :aria-label="t('edit')" :title="t('edit')" severity="secondary" text :disabled="loading || saving || detailLoading || !!staged" @click="edit(data)" /><AppButton icon="pi pi-trash" :aria-label="t('delete')" :title="t('delete')" severity="danger" text :disabled="loading || saving || detailLoading || !!staged" @click="remove(data)" /></div></template></Column>
      <template #empty><div class="email-empty"><i class="pi pi-envelope" aria-hidden="true" /><strong>{{ t('emailSettings.noConfig') }}</strong><p>{{ t('emailSettings.noConfigDescription') }}</p></div></template>
    </DataTable>
    <footer class="email-save-bar"><div><strong>{{ t(staged ? 'emailSettings.unsavedConfig' : 'emailSettings.noChanges') }}</strong><small>{{ t('emailSettings.configCrudNote') }}</small></div><div class="email-actions"><AppButton :label="t('emailSettings.undo')" severity="secondary" outlined :disabled="!staged || saving || loading" @click="undo" /><AppButton :label="t('save')" icon="pi pi-save" :loading="saving" :disabled="!staged || saving || loading" @click="save" /></div></footer>
    <Dialog :visible="dialog" modal :header="t(editingConfig ? 'emailSettings.editConfig' : 'emailSettings.addConfig')" class="email-settings-dialog" :style="{ width: '900px', maxWidth: '96vw' }" :closable="!saving && !detailLoading" :close-on-escape="!saving && !detailLoading" @update:visible="!$event && closeDialog()">
      <div v-if="detailLoading" class="email-dialog-loading" role="status"><i class="pi pi-spin pi-spinner" aria-hidden="true" />{{ t('emailSettings.loadingConfig') }}</div>
      <div v-if="error && dialog" class="email-error" role="alert">{{ error }}<AppButton v-if="editingConfig" :label="t('refresh')" severity="secondary" outlined :disabled="detailLoading" @click="edit(editingConfig)" /></div>
      <form v-if="!detailLoading" id="email-config-form" class="email-config-form" @submit.prevent="apply" novalidate>
        <div class="email-form-section"><h3>{{ t('emailSettings.senderSection') }}</h3><div class="email-form-grid">
          <label>{{ t('emailSettings.fields.channel') }}<input value="EMAIL" disabled /></label>
          <label>{{ t('emailSettings.fields.provider') }}<input :value="editingConfig?.provider || 'GMAIL_SMTP'" disabled /></label>
          <label>{{ t('emailSettings.fields.senderEmail') }} *<input v-model="form.senderEmail" type="email" maxlength="256" autocomplete="email" :aria-invalid="!!formErrors.senderEmail" :aria-describedby="formErrors.senderEmail ? 'email-sender-error' : undefined" /><small v-if="formErrors.senderEmail" id="email-sender-error" class="email-field-error">{{ t(formErrors.senderEmail) }}</small></label>
          <label>{{ t('emailSettings.fields.senderName') }}<input v-model="form.senderName" maxlength="200" :aria-invalid="!!formErrors.senderName" /><small v-if="formErrors.senderName" class="email-field-error">{{ t(formErrors.senderName) }}</small></label>
        </div></div>
        <div class="email-form-section"><h3>{{ t('emailSettings.server') }}</h3><div class="email-form-grid">
          <label>{{ t('emailSettings.fields.smtpHost') }}<input :value="editingConfig?.smtpHost || 'smtp.gmail.com'" disabled /></label>
          <label>{{ t('emailSettings.fields.smtpPort') }}<input :value="editingConfig?.smtpPort || 587" disabled /></label>
          <label class="email-checkbox"><input type="checkbox" :checked="editingConfig?.useStartTls ?? true" disabled />{{ t('emailSettings.fields.useStartTls') }}</label>
          <label>{{ t('emailSettings.fields.secretReference') }}<input :value="t('emailSettings.serverManaged')" disabled /></label>
        </div><p class="email-field-hint">{{ t('emailSettings.serverFieldsNote') }}</p></div>
        <div class="email-form-section"><h3>{{ t('emailSettings.delivery') }}</h3><div class="email-form-grid email-form-grid-three">
          <label>{{ t('emailSettings.fields.batchSize') }}<input v-model.number="form.batchSize" type="number" min="1" max="1000" step="1" :aria-invalid="!!formErrors.batchSize" /><small v-if="formErrors.batchSize" class="email-field-error">{{ t(formErrors.batchSize) }}</small></label>
          <label>{{ t('emailSettings.fields.maxRetry') }}<input v-model.number="form.maxRetry" type="number" min="0" max="20" step="1" :aria-invalid="!!formErrors.maxRetry" /><small v-if="formErrors.maxRetry" class="email-field-error">{{ t(formErrors.maxRetry) }}</small></label>
          <label>{{ t('emailSettings.fields.delayBetweenMessagesMs') }}<input v-model.number="form.delayBetweenMessagesMs" type="number" min="0" max="60000" step="1" :aria-invalid="!!formErrors.delayBetweenMessagesMs" /><small v-if="formErrors.delayBetweenMessagesMs" class="email-field-error">{{ t(formErrors.delayBetweenMessagesMs) }}</small></label>
        </div><label class="email-enable-switch"><input v-model="form.isEnabled" type="checkbox" role="switch" /><span><strong>{{ t('emailSettings.fields.isEnabled') }}</strong><small>{{ t('emailSettings.enabledHint') }}</small></span></label></div>
        <details v-if="editingConfig" class="email-record-details"><summary>{{ t('emailSettings.recordInfo') }}</summary><dl><dt>ID</dt><dd>{{ editingConfig.id }}</dd><dt>RowVersion</dt><dd><code>{{ editingConfig.rowVersion }}</code></dd><dt>{{ t('emailSettings.fields.displayName') }}</dt><dd>{{ t('emailSettings.notExposed') }}</dd><dt>{{ t('emailSettings.fields.timestamps') }}</dt><dd>{{ t('emailSettings.notExposed') }}</dd></dl></details>
      </form>
      <template #footer><AppButton :label="t('cancel')" severity="secondary" outlined :disabled="saving || detailLoading" @click="closeDialog" /><AppButton type="submit" form="email-config-form" :label="t('emailSettings.applyChanges')" icon="pi pi-check" :disabled="saving || detailLoading || !!error" /></template>
    </Dialog>
  </section>
</template>
