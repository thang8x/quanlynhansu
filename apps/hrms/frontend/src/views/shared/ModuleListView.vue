<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import Select from 'primevue/select';
import MultiSelect from 'primevue/multiselect';
import InputText from 'primevue/inputtext';
import Dialog from 'primevue/dialog';
import AppButton from '@/components/common/AppButton.vue';
import AppDataTable from '@/components/common/AppDataTable.vue';
import AppForm from '@/components/common/AppForm.vue';
import { getModule, departments } from '@/constants/modules';
import { useRecords } from '@/composables/useRecords';
import { usePermission } from '@/composables/usePermission';
import { useToast } from '@/composables/useToast';
import { useConfirm } from '@/composables/useConfirm';
import { ApiError, apiErrorKey } from '@/services/api/apiErrorHandler';
import { exportCsv } from '@/utils/export';
import type { HrRecord } from '@/types/common';
const props = defineProps<{ module: string }>();
const definition = getModule(props.module);
const { t } = useI18n();
const router = useRouter();
function viewRow(row: HrRecord) {
  router.push('/' + props.module + '/' + row.id);
}
const permission = usePermission();
const toast = useToast();
const confirm = useConfirm();
const { rows, all, total, loading, error, query, load, reset, save, remove, simulateError } =
  useRecords(props.module);
const visibleColumns = ref([...definition.columns]);
const dialog = ref(false),
  busy = ref(false),
  more = ref(false);
const editing = ref<HrRecord>({ id: '', code: '', name: '', status: 'draft' });
const fieldErrors = ref<Record<string, string>>({});
const dialogError = ref('');
const simulation = ref(0);
const options = computed(() =>
  [0, 400, 401, 403, 404, 409, 422, 429, 500, 503].map((value) => ({
    value,
    label: value ? String(value) : t('normal'),
  })),
);
function edit(row?: HrRecord) {
  editing.value = row ? { ...row } : { id: '', code: '', name: '', status: 'draft' };
  fieldErrors.value = {};
  dialogError.value = '';
  dialog.value = true;
}
async function submit(row: HrRecord) {
  busy.value = true;
  dialogError.value = '';
  try {
    await save(row);
    dialog.value = false;
    toast.success('success');
  } catch (e) {
    dialogError.value = apiErrorKey(e);
    fieldErrors.value = e instanceof ApiError ? e.fields : {};
  } finally {
    busy.value = false;
  }
}
function action(row: HrRecord, status: string) {
  confirm(async () => {
    try {
      await save({ ...row, status });
      toast.success('success');
    } catch (e) {
      toast.error(apiErrorKey(e));
    }
  });
}
function deleteRow(row: HrRecord) {
  confirm(async () => {
    try {
      await remove(row.id);
      toast.success('success');
    } catch (e) {
      toast.error(apiErrorKey(e));
    }
  });
}
function download() {
  exportCsv(
    all.value,
    visibleColumns.value,
    visibleColumns.value.map((c) => t(c)),
    props.module,
  );
}
function filter() {
  query.page = 1;
}
</script>
<template>
  <section>
    <div class="page-heading">
      <div>
        <div class="eyebrow">{{ t('workspace') }} / {{ t('modules.' + module) }}</div>
        <h1>{{ t('modules.' + module) }}</h1>
        <p>{{ t('subtitle') }}</p>
      </div>
      <AppButton
        v-if="permission.can(module, 'create')"
        :label="t('create')"
        icon="pi pi-plus"
        @click="edit()"
      />
    </div>
    <div class="panel">
      <div class="panel-top">
        <div class="panel-title">
          <h2>{{ t('modules.' + module) }}</h2>
          <span class="count-pill">{{ total }}</span>
        </div>
        <div class="toolbar-actions">
          <AppButton
            :label="t('export')"
            icon="pi pi-download"
            severity="secondary"
            outlined
            @click="download"
          /><AppButton
            :aria-label="t('refresh')"
            icon="pi pi-refresh"
            severity="secondary"
            text
            @click="load"
          /><AppButton
            :aria-label="t('more')"
            icon="pi pi-ellipsis-h"
            severity="secondary"
            text
            @click="more = !more"
          />
        </div>
      </div>
      <div class="filters">
        <div class="search-field">
          <i class="pi pi-search" /><InputText
            v-model="query.search"
            :placeholder="t('search')"
            :aria-label="t('search')"
            @update:model-value="filter"
          />
        </div>
        <Select
          v-model="query.filters.department"
          :options="departments"
          :placeholder="t('department')"
          show-clear
          @change="filter"
        /><Select
          v-model="query.filters.status"
          :options="
            ['active', 'pending', 'expired', 'draft', 'approved', 'rejected', 'terminated'].map(
              (v) => ({ value: v, label: t(v) }),
            )
          "
          option-label="label"
          option-value="value"
          :placeholder="t('status')"
          show-clear
          @change="filter"
        /><AppButton
          :aria-label="t('reset')"
          icon="pi pi-filter-slash"
          text
          severity="secondary"
          @click="reset"
        />
      </div>
      <div v-if="more" class="advanced-filters">
        <label
          >{{ t('columns')
          }}<MultiSelect
            v-model="visibleColumns"
            :options="definition.columns.map((v) => ({ value: v, label: t(v) }))"
            option-label="label"
            option-value="value"
            display="chip" /></label
        ><label
          >{{ t('simulate')
          }}<Select
            v-model="simulation"
            :options="options"
            option-label="label"
            option-value="value"
            @change="
              simulateError(simulation);
              load();
            "
        /></label>
      </div>
      <AppDataTable
        :rows="rows"
        :columns="visibleColumns"
        :total="total"
        :page="query.page"
        :page-size="query.pageSize"
        :loading="loading"
        :error="error"
        @page="
          query.page = $event.page + 1;
          query.pageSize = $event.rows;
        "
        @sort="
          query.sortField = $event.sortField || 'code';
          query.sortOrder = $event.sortOrder || 1;
        "
        @view="viewRow"
        @reset="reset"
        @retry="load"
      >
        <template #actions="{ row }">
          <div class="row-actions">
            <button
              class="icon-button"
              :title="t('view')"
              :aria-label="t('view')"
              @click="viewRow(row)"
            >
              <i class="pi pi-eye" /></button
            ><button
              v-if="permission.can(module, 'edit')"
              class="icon-button"
              :title="t('edit')"
              :aria-label="t('edit')"
              @click="edit(row)"
            >
              <i class="pi pi-pencil" /></button
            ><button
              v-if="row.status === 'pending' && permission.can(module, 'approve')"
              class="icon-button"
              :title="t('approve')"
              :aria-label="t('approve')"
              @click="action(row, 'approved')"
            >
              <i class="pi pi-check" /></button
            ><button
              v-if="permission.can(module, 'delete')"
              class="icon-button danger-text"
              :title="t('delete')"
              :aria-label="t('delete')"
              @click="deleteRow(row)"
            >
              <i class="pi pi-trash" />
            </button>
          </div>
        </template>
      </AppDataTable>
    </div>
    <p class="page-footnote"><i class="pi pi-shield" /> {{ t('demo') }}</p>
    <Dialog
      v-model:visible="dialog"
      modal
      :header="t(editing.id ? 'edit' : 'create')"
      :style="{ width: '740px' }"
      :breakpoints="{ '800px': '95vw' }"
    >
      <p v-if="dialogError" class="field-error" role="alert">
        {{ t(dialogError) }}
      </p>
      <AppForm
        :record="editing"
        :fields="definition.fields"
        :busy="busy"
        :server-errors="fieldErrors"
        @save="submit"
        @cancel="dialog = false"
      />
    </Dialog>
  </section>
</template>
