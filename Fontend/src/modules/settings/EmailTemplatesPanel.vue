<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Dialog from 'primevue/dialog';
import Editor from 'primevue/editor';
import Tag from 'primevue/tag';
import AppButton from '@/components/common/AppButton.vue';
import { useToast } from '@/composables/useToast';
import { emailPreviewDocument, normalizeTemplateHtml, validateTemplate, type EmailTemplate, type EmailTemplateInput, type ValidationErrors } from './email-settings.model';
import { loadEmailTemplates, saveEmailTemplate, EmailSettingsError } from './email-settings.service';
import { useEmailSettingsMessages, useEmailUnsaved } from './useEmailSettings';

const { t, locale } = useI18n();
const { message } = useEmailSettingsMessages();
const toast = useToast();
const rows = ref<EmailTemplate[]>([]), page = ref(1), pageSize = 50;
const loading = ref(false), saving = ref(false), error = ref(''), search = ref('');
const dialog = ref(false), detailError = ref('');
const selected = ref<EmailTemplate | null>(null);
const editorView = ref<'visual' | 'source' | 'preview'>('visual');
const emptyForm = (): EmailTemplateInput => ({ maMau: '', tenMau: '', tieuDe: '', noiDung: '' });
const form = reactive(emptyForm());
const baseline = ref('');
const errors = ref<ValidationErrors>({});
const dirty = computed(() => dialog.value && JSON.stringify(form) !== baseline.value);
useEmailUnsaved(dirty, saving);
const visibleRows = computed(() => {
  const term = search.value.trim().toLocaleLowerCase();
  return rows.value.filter(row => `${row.maMau} ${row.tenMau} ${row.tieuDe || ''}`.toLocaleLowerCase().includes(term));
});
const preview = computed(() => emailPreviewDocument(form.noiDung));
let listRequest = 0;
async function load(target = page.value) {
  const request = ++listRequest;
  loading.value = true;
  error.value = '';
  try {
    const result = await loadEmailTemplates(target, pageSize);
    if (request !== listRequest) return;
    rows.value = result;
    page.value = target;
    search.value = '';
  } catch (e) { if (request === listRequest) error.value = message(e); }
  finally { if (request === listRequest) loading.value = false; }
}
function open(row?: EmailTemplate) {
  if (saving.value) return;
  selected.value = row || null;
  Object.assign(form, emptyForm());
  if (row) Object.assign(form, {
    maMau: row.maMau,
    tenMau: row.tenMau,
    tieuDe: row.tieuDe || '',
    noiDung: row.noiDung || '',
  });
  baseline.value = JSON.stringify(form);
  errors.value = {};
  detailError.value = '';
  editorView.value = 'visual';
  dialog.value = true;
}
function close() {
  if (saving.value || (dirty.value && !window.confirm(t('emailSettings.discard')))) return;
  dialog.value = false;
}
async function save() {
  if (saving.value || (!!detailError.value && !form.maMau) || !dialog.value) return;
  const input = { ...form, noiDung: normalizeTemplateHtml(form.noiDung) };
  errors.value = validateTemplate(input);
  if (Object.keys(errors.value).length) return;
  saving.value = true;
  detailError.value = '';
  try {
    const saved = await saveEmailTemplate(input);
    // PUT creates a version, so close before reloading to prevent accidental resubmission.
    dialog.value = false;
    baseline.value = JSON.stringify(form);
    toast.success(t('emailSettings.templateSaved', { code: saved.maMau, version: saved.phienBan }));
    await load(1);
  } catch (e) {
    detailError.value = e instanceof EmailSettingsError && e.code === 'VALIDATION_ERROR' && /\bstyle\s*=|\bclass\s*=/i.test(input.noiDung)
      ? t('emailSettings.formatRejected') : message(e);
  } finally { saving.value = false; }
}
function clearSaveError() { if (!saving.value) { detailError.value = ''; errors.value = {}; } }
onMounted(() => load());
onBeforeUnmount(() => { ++listRequest; });
</script>

<template>
  <section class="email-settings-panel" :aria-busy="loading">
    <header class="email-panel-heading"><div><h2>{{ t('emailSettings.templates') }}</h2><p>{{ t('emailSettings.templatesDescription') }}</p></div><div class="email-actions"><AppButton :label="t('refresh')" icon="pi pi-refresh" severity="secondary" outlined :disabled="loading || saving" @click="load()" /><AppButton :label="t('emailSettings.addTemplate')" icon="pi pi-plus" :disabled="saving" @click="open()" /></div></header>
    <div class="email-list-tools"><label class="email-search-label"><i class="pi pi-search" aria-hidden="true" /><input v-model="search" type="search" :placeholder="t('emailSettings.searchPage')" :aria-label="t('emailSettings.searchPage')" /></label><span>{{ t('emailSettings.pageCount', { count: rows.length }) }}</span></div>
    <p class="email-notice"><i class="pi pi-history" aria-hidden="true" />{{ t('emailSettings.versionNotice') }}</p>
    <div v-if="error" class="email-error" role="alert">{{ error }}<AppButton :label="t('refresh')" severity="secondary" outlined :disabled="loading" @click="load()" /></div>
    <DataTable :value="visibleRows" :loading="loading" data-key="id" scrollable class="email-data-table" :table-style="{ minWidth: '690px' }">
      <Column :header="t('emailSettings.fields.templateName')" style="min-width: 210px"><template #body="{ data }"><button class="email-template-link" :disabled="saving" @click="open(data)"><span class="email-template-icon"><i class="pi pi-file-edit" aria-hidden="true" /></span><span><strong>{{ data.tenMau }}</strong><small>{{ data.maMau }} · {{ data.maKenh }}</small></span></button></template></Column>
      <Column field="tieuDe" :header="t('emailSettings.fields.subject')" style="min-width: 200px"><template #body="{ data }"><span class="email-subject" :title="data.tieuDe">{{ data.tieuDe || '—' }}</span></template></Column>
      <Column :header="t('emailSettings.fields.version')" style="min-width: 100px"><template #body="{ data }"><span class="email-version">v{{ data.phienBan }}</span></template></Column>
      <Column :header="t('status')" style="min-width: 120px"><template #body="{ data }"><Tag :value="t(data.isActive ? 'emailSettings.active' : 'emailSettings.inactive')" :severity="data.isActive ? 'success' : 'secondary'" /></template></Column>
      <Column :header="t('actions')" frozen align-frozen="right" style="min-width: 110px"><template #body="{ data }"><div class="email-row-actions"><AppButton icon="pi pi-pencil" :aria-label="t('edit') + ' ' + data.tenMau" :title="t('edit')" severity="secondary" text :disabled="saving" @click="open(data)" /><span class="email-disabled-action" tabindex="0" :title="t('emailSettings.deleteUnavailable')"><AppButton icon="pi pi-trash" :aria-label="t('delete') + ' ' + data.tenMau" severity="danger" text disabled /></span></div></template></Column>
      <template #empty><div class="email-empty"><i class="pi pi-file-edit" aria-hidden="true" /><strong>{{ t(search ? 'emailSettings.noMatches' : 'emailSettings.noTemplates') }}</strong><p>{{ t('emailSettings.templateEmptyDescription') }}</p></div></template>
    </DataTable>
    <footer class="email-pagination"><small>{{ t('emailSettings.deleteUnavailable') }}</small><div><AppButton icon="pi pi-chevron-left" :aria-label="t('emailSettings.previousPage')" severity="secondary" outlined :disabled="loading || saving || page === 1" @click="load(page - 1)" /><span>{{ t('emailSettings.page', { page }) }}</span><AppButton icon="pi pi-chevron-right" :aria-label="t('emailSettings.nextPage')" severity="secondary" outlined :disabled="loading || saving || rows.length < pageSize" @click="load(page + 1)" /></div></footer>
    <Dialog :visible="dialog" modal :header="t(selected ? 'emailSettings.editTemplate' : 'emailSettings.addTemplate')" class="email-settings-dialog email-template-dialog" :style="{ width: '1120px', maxWidth: '96vw' }" :closable="!saving" :close-on-escape="!saving" @update:visible="!$event && close()">
      <div v-if="detailError" class="email-error" role="alert">{{ detailError }}<AppButton v-if="!form.maMau && selected" :label="t('refresh')" severity="secondary" outlined @click="open(selected)" /></div>
      <form id="email-template-form" class="email-template-form" @submit.prevent="save" novalidate>
        <fieldset :disabled="saving || !!detailError && !form.maMau">
          <div class="email-form-grid email-template-metadata">
            <label>{{ t('emailSettings.fields.templateCode') }} *<input v-model="form.maMau" maxlength="80" :readonly="!!selected" :aria-invalid="!!errors.maMau" @input="clearSaveError" /><small v-if="errors.maMau" class="email-field-error">{{ t(errors.maMau) }}</small></label>
            <label>{{ t('emailSettings.fields.templateName') }} *<input v-model="form.tenMau" maxlength="200" :aria-invalid="!!errors.tenMau" @input="clearSaveError" /><small v-if="errors.tenMau" class="email-field-error">{{ t(errors.tenMau) }}</small></label>
            <label class="email-full-width">{{ t('emailSettings.fields.subject') }} *<input v-model="form.tieuDe" maxlength="300" :aria-invalid="!!errors.tieuDe" @input="clearSaveError" /><small v-if="errors.tieuDe" class="email-field-error">{{ t(errors.tieuDe) }}</small></label>
          </div>
          <div class="email-editor-heading"><label id="email-html-label">{{ t('emailSettings.fields.html') }} *</label><div class="email-editor-tabs" role="group" :aria-label="t('emailSettings.editorMode')"><button v-for="mode in (['visual','source','preview'] as const)" :key="mode" type="button" :aria-pressed="editorView === mode" :class="{ active: editorView === mode }" @click="editorView = mode">{{ t(`emailSettings.editor.${mode}`) }}</button></div></div>
          <div class="email-editor-body">
            <Editor v-if="editorView === 'visual'" v-model="form.noiDung" :readonly="saving" :editor-style="{ height: '320px' }" :aria-label="t('emailSettings.fields.html')" :formats="['header','bold','italic','underline','color','background','list','align','link']" @update:model-value="clearSaveError">
              <template #toolbar>
                <span class="ql-formats"><select class="ql-header" :aria-label="t('emailSettings.toolbar.heading')"><option selected value="">{{ t('emailSettings.toolbar.normal') }}</option><option value="1">H1</option><option value="2">H2</option><option value="3">H3</option></select></span>
                <span class="ql-formats"><button type="button" class="ql-bold" :aria-label="t('emailSettings.toolbar.bold')" /><button type="button" class="ql-italic" :aria-label="t('emailSettings.toolbar.italic')" /><button type="button" class="ql-underline" :aria-label="t('emailSettings.toolbar.underline')" /></span>
                <span class="ql-formats"><select class="ql-color" :aria-label="t('emailSettings.toolbar.color')" /><select class="ql-background" :aria-label="t('emailSettings.toolbar.background')" /></span>
                <span class="ql-formats"><button type="button" class="ql-list" value="ordered" :aria-label="t('emailSettings.toolbar.ordered')" /><button type="button" class="ql-list" value="bullet" :aria-label="t('emailSettings.toolbar.bullet')" /><select class="ql-align" :aria-label="t('emailSettings.toolbar.align')" /></span>
                <span class="ql-formats"><button type="button" class="ql-link" :aria-label="t('emailSettings.toolbar.link')" /><button type="button" class="ql-clean" :aria-label="t('emailSettings.toolbar.clean')" /></span>
              </template>
            </Editor>
            <textarea v-else-if="editorView === 'source'" v-model="form.noiDung" class="email-html-source" spellcheck="false" aria-labelledby="email-html-label" :disabled="saving" @input="clearSaveError" />
            <iframe v-else :srcdoc="preview" sandbox="" referrerpolicy="no-referrer" :title="t('emailSettings.editor.preview')" class="email-html-preview" />
          </div>
          <small v-if="errors.noiDung" class="email-field-error">{{ t(errors.noiDung) }}</small>
          <div class="email-editor-meta"><span>{{ t('emailSettings.placeholderHint') }}</span><span>{{ form.noiDung.length.toLocaleString(locale) }} / 100.000</span></div>
          <p class="email-notice email-notice-warning"><i class="pi pi-palette" aria-hidden="true" />{{ t('emailSettings.formatNotice') }}</p>
          <div class="email-template-version-note"><Tag value="EMAIL" severity="info" /><span>{{ selected ? t('emailSettings.editVersion', { version: selected.phienBan }) : t('emailSettings.newVersion') }}</span></div>
        </fieldset>
      </form>
      <template #footer><span class="email-dialog-footer-note">{{ t('emailSettings.versionNotice') }}</span><AppButton :label="t('cancel')" severity="secondary" outlined :disabled="saving" @click="close" /><AppButton type="submit" form="email-template-form" :label="t('save')" icon="pi pi-save" :loading="saving" :disabled="saving || !form.maMau || !dirty" /></template>
    </Dialog>
  </section>
</template>
