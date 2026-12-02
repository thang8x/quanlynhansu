<script setup lang="ts">
import { computed, ref } from 'vue';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';
import Dialog from 'primevue/dialog';
import Checkbox from 'primevue/checkbox';
import AppButton from '@/components/common/AppButton.vue';
import AppInput from '@/components/common/AppInput.vue';
import AppSelect from '@/components/common/AppSelect.vue';
import {
  movementDirections,
  movementTypeFlags,
  type MovementType,
  type MovementTypeInput,
} from './insurance-movements';
import { deleteMovementType, movementError, saveMovementType } from './insurance-movements.service';

const props = defineProps<{
  items: MovementType[];
  loading: boolean;
  loadError: string;
  canManage: boolean;
}>();
const emit = defineEmits<{ saved: [item: MovementType]; removed: [code: string]; retry: [] }>();
const group = ref('');
const status = ref('');
const keyword = ref('');
const statusOptions = [
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
];
const first = ref(0);
const busy = ref(false);
const error = ref('');
const notice = ref('');
const editing = ref<MovementType>();
const removing = ref<MovementType>();
const directionOptions = computed(() => {
  const value = editing.value?.huongBienDong;
  return value !== undefined && !movementDirections.some((option) => option.value === value)
    ? [{ value, label: String(value) }, ...movementDirections]
    : movementDirections;
});
const create = ref(false);
const groups = computed(() => [...new Set(props.items.map((item) => item.nhomBienDong))].sort());
const rows = computed(() => {
  const term = keyword.value.trim().toLocaleLowerCase('vi');
  return props.items.filter(
    (item) =>
      (!group.value || item.nhomBienDong === group.value) &&
      (!status.value || item.trangThai === (status.value === 'active')) &&
      (!term ||
        [item.maLoaiBienDong, item.tenLoaiBienDong].some((value) =>
          value.toLocaleLowerCase('vi').includes(term),
        )),
  );
});

function open(item?: MovementType) {
  create.value = !item;
  error.value = '';
  editing.value = item
    ? { ...item }
    : {
        maLoaiBienDong: '',
        tenLoaiBienDong: '',
        nhomBienDong: '',
        moTa: '',
        huongBienDong: 0,
        thuTu: 0,
        trangThai: true,
        yeuCauMucLuongCu: false,
        yeuCauMucLuongMoi: false,
        yeuCauNgayApDung: true,
        yeuCauPheDuyet: false,
        choPhepTuDong: false,
      };
}

async function save() {
  if (busy.value || !editing.value || !props.canManage) return;
  const values = editing.value;
  const input: MovementTypeInput = {
    nhomBienDong: values.nhomBienDong,
    huongBienDong: values.huongBienDong,
    thuTu: values.thuTu,
    trangThai: values.trangThai,
    yeuCauMucLuongCu: values.yeuCauMucLuongCu,
    yeuCauMucLuongMoi: values.yeuCauMucLuongMoi,
    yeuCauNgayApDung: values.yeuCauNgayApDung,
    yeuCauPheDuyet: values.yeuCauPheDuyet,
    choPhepTuDong: values.choPhepTuDong,
    tenLoaiBienDong: values.tenLoaiBienDong.trim(),
    moTa: values.moTa?.trim() || null,
  };
  if (!input.tenLoaiBienDong) {
    error.value = 'Nhập tên loại biến động.';
    return;
  }
  busy.value = true;
  error.value = '';
  notice.value = '';
  try {
    emit('saved', await saveMovementType(values.maLoaiBienDong, input, create.value));
    notice.value = create.value ? 'Đã thêm loại biến động.' : 'Đã cập nhật loại biến động.';
    editing.value = undefined;
  } catch (cause) {
    error.value = movementError(cause, 'Không thể lưu loại biến động. Vui lòng thử lại.');
  } finally {
    busy.value = false;
  }
}

async function remove() {
  if (busy.value || !removing.value || !props.canManage) return;
  const code = removing.value.maLoaiBienDong;
  busy.value = true;
  error.value = '';
  notice.value = '';
  try {
    await deleteMovementType(code);
    if (rows.value.length - 1 <= first.value) first.value = 0;
    if (
      group.value === removing.value.nhomBienDong &&
      props.items.filter((item) => item.nhomBienDong === group.value).length === 1
    )
      group.value = '';
    emit('removed', code);
    removing.value = undefined;
    notice.value = 'Đã xóa loại biến động.';
  } catch (cause) {
    error.value = movementError(cause, 'Không thể xóa loại biến động. Vui lòng thử lại.');
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="bhxh-card">
    <header class="bhxh-list-toolbar">
      <div>
        <h2>Danh mục loại biến động BHXH</h2>
        <p>Quản lý mã, nhóm và các yêu cầu kê khai của từng loại biến động.</p>
      </div>
      <AppButton
        v-if="canManage"
        label="Thêm loại biến động"
        icon="pi pi-plus"
        :disabled="loading || !!loadError"
        @click="open()"
      />
    </header>
    <div class="bhxh-filters">
      <fieldset>
        <label>Mã hoặc tên <AppInput
          v-model="keyword"
          type="search"
          @input="first = 0"
        /></label>
        <div class="movement-field">
          <label
            id="movement-type-filter-group-label"
            for="movement-type-filter-group"
          >Nhóm biến động</label>
          <AppSelect
            :model-value="group || null"
            input-id="movement-type-filter-group"
            aria-labelledby="movement-type-filter-group-label"
            :options="groups"
            placeholder="Tất cả nhóm"
            show-clear
            @update:model-value="
              group = $event ?? '';
              first = 0;
            "
          />
        </div>
        <div class="movement-field">
          <label
            id="movement-type-filter-status-label"
            for="movement-type-filter-status"
          >Trạng thái</label>
          <AppSelect
            :model-value="status || null"
            input-id="movement-type-filter-status"
            aria-labelledby="movement-type-filter-status-label"
            :options="statusOptions"
            option-label="label"
            option-value="value"
            placeholder="Tất cả trạng thái"
            show-clear
            @update:model-value="
              status = $event ?? '';
              first = 0;
            "
          />
        </div>
      </fieldset>
    </div>
    <p
      v-if="notice"
      class="bhxh-notice"
      role="status"
    >
      {{ notice }}
    </p>
    <div
      v-if="loadError"
      class="bhxh-state"
    >
      <p
        class="bhxh-error"
        role="alert"
      >
        {{ loadError }}
      </p>
      <AppButton
        label="Thử lại"
        outlined
        @click="emit('retry')"
      />
    </div>
    <DataTable
      v-else
      v-model:first="first"
      :value="rows"
      :loading="loading"
      data-key="maLoaiBienDong"
      paginator
      :rows="20"
      scrollable
    >
      <template #empty>
        Không có loại biến động phù hợp.
      </template>
      <Column
        field="maLoaiBienDong"
        header="Mã loại"
      />
      <Column
        field="tenLoaiBienDong"
        header="Tên loại biến động"
      />
      <Column
        field="nhomBienDong"
        header="Nhóm"
      />
      <Column
        field="huongBienDong"
        header="Hướng"
      >
        <template #body="{ data }">
          {{
            movementDirections.find(({ value }) => value === data.huongBienDong)?.label ??
              data.huongBienDong
          }}
        </template>
      </Column>
      <Column
        field="thuTu"
        header="Thứ tự"
      />
      <Column
        field="trangThai"
        header="Trạng thái"
      >
        <template #body="{ data }">
          {{ data.trangThai ? 'Đang hoạt động' : 'Ngừng hoạt động' }}
        </template>
      </Column>
      <Column
        v-if="canManage"
        header="Thao tác"
      >
        <template #body="{ data }">
          <div class="bhxh-row-actions">
            <AppButton
              label="Sửa"
              icon="pi pi-pencil"
              text
              size="small"
              @click="open(data)"
            />
            <AppButton
              label="Xóa"
              icon="pi pi-trash"
              text
              severity="danger"
              size="small"
              @click="
                error = '';
                removing = data;
              "
            />
          </div>
        </template>
      </Column>
    </DataTable>
    <Dialog
      class="movement-controls"
      :visible="!!editing"
      :header="create ? 'Thêm loại biến động' : 'Chỉnh sửa loại biến động'"
      :closable="!busy"
      :close-on-escape="!busy"
      modal
      :style="{ width: 'min(92vw, 48rem)' }"
      @update:visible="!$event && !busy && (editing = undefined)"
    >
      <form
        v-if="editing"
        @submit.prevent="save"
      >
        <fieldset
          class="bhxh-form-shell bhxh-form-grid"
          :disabled="busy"
        >
          <label>Mã loại *
            <AppInput
              v-model="editing.maLoaiBienDong"
              required
              maxlength="30"
              pattern="[!-~]+"
              :readonly="!create"
            /></label>
          <label>Tên loại * <AppInput
            v-model="editing.tenLoaiBienDong"
            required
            maxlength="150"
          /></label>
          <label>Nhóm biến động *
            <AppInput
              v-model="editing.nhomBienDong"
              required
              maxlength="20"
              pattern="[!-~]+"
              list="insurance-movement-type-groups"
            /></label>
          <datalist id="insurance-movement-type-groups">
            <option
              v-for="item in groups"
              :key="item"
              :value="item"
            />
          </datalist>
          <div class="movement-field">
            <label
              id="movement-type-direction-label"
              for="movement-type-direction"
            >Hướng biến động</label>
            <AppSelect
              v-model="editing.huongBienDong"
              input-id="movement-type-direction"
              aria-labelledby="movement-type-direction-label"
              :options="directionOptions"
              option-label="label"
              option-value="value"
              :disabled="busy"
            />
          </div>
          <label>Thứ tự
            <AppInput
              v-model.number="editing.thuTu"
              type="number"
              step="1"
              min="-2147483648"
              max="2147483647"
              required
            /></label>
          <label>Mô tả <AppInput
            v-model="editing.moTa"
            maxlength="500"
          /></label>
        </fieldset>
        <fieldset
          class="bhxh-form-shell movement-flags"
          :disabled="busy"
        >
          <legend>Quy tắc áp dụng</legend>
          <label
            v-for="flag in movementTypeFlags"
            :key="flag.key"
          >
            <Checkbox
              v-model="editing[flag.key]"
              binary
              :disabled="busy"
            /> {{ flag.label }}
          </label>
        </fieldset>
        <p
          v-if="error"
          class="bhxh-error"
          role="alert"
        >
          {{ error }}
        </p>
        <div class="bhxh-form-footer">
          <AppButton
            type="button"
            label="Hủy"
            outlined
            :disabled="busy"
            @click="editing = undefined"
          />
          <AppButton
            type="submit"
            label="Lưu loại biến động"
            icon="pi pi-check"
            :loading="busy"
          />
        </div>
      </form>
    </Dialog>
    <Dialog
      class="movement-controls"
      :visible="!!removing"
      header="Xóa loại biến động"
      :closable="!busy"
      :close-on-escape="!busy"
      modal
      :style="{ width: 'min(92vw, 32rem)' }"
      @update:visible="!$event && !busy && (removing = undefined)"
    >
      <p>
        Xóa <strong>{{ removing?.tenLoaiBienDong }}</strong> ({{ removing?.maLoaiBienDong }})?
      </p>
      <p
        v-if="error"
        class="bhxh-error"
        role="alert"
      >
        {{ error }}
      </p>
      <template #footer>
        <AppButton
          label="Hủy"
          outlined
          :disabled="busy"
          @click="removing = undefined"
        />
        <AppButton
          label="Xóa"
          severity="danger"
          :loading="busy"
          @click="remove"
        />
      </template>
    </Dialog>
  </section>
</template>
