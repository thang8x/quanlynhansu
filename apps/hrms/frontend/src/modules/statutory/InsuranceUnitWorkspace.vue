<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import Dialog from 'primevue/dialog';
import Menu from 'primevue/menu';
import Tree from 'primevue/tree';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import { employeeService } from '@/services/modules/employee.service';
import type { MasterCode } from '@/types/employee.type';
import InsuranceUnitForm from './InsuranceUnitForm.vue';
import {
  deleteInsuranceUnit,
  listInsuranceUnits,
  saveInsuranceUnit,
  unitError,
} from './insurance-units.service';
import {
  indexInsuranceUnits,
  unitLevels,
  unitStatuses,
  unitTextFields,
  type InsuranceUnit,
  type InsuranceUnitInput,
} from './insurance-units';
import './insurance-records.css';
import './insurance-units.css';

const { can } = usePermission();
const canManage = computed(() => can('insurance', 'manage-records'));
const units = ref<InsuranceUnit[]>([]);
const selectedId = ref<number>();
const expandedKeys = ref<Record<string, boolean>>({});
const loading = ref(true);
const loadError = ref('');
const busy = ref(false);
const actionError = ref('');
const notice = ref('');
const menu = ref<InstanceType<typeof Menu>>();
const editUnit = ref<InsuranceUnit>();
const deleteUnit = ref<InsuranceUnit>();
const createParent = ref<InsuranceUnit>();
const createStep = ref<'parent' | 'form'>();
const provinces = ref<MasterCode[]>([]);
const provincesLoading = ref(false);
const provincesError = ref(false);
let listRequest: AbortController | undefined
let disposed = false;

const hierarchy = computed(() => indexInsuranceUnits(units.value));
const selected = computed(() => hierarchy.value.byId.get(selectedId.value ?? -1));
const children = computed(() => hierarchy.value.children.get(selectedId.value ?? -1) ?? []);
const selectionKeys = computed(() => (selected.value ? { [selected.value.id]: true } : {}));
const provinceNames = computed(
  () => new Map(provinces.value.map(({ maKey, tenGiaTri }) => [maKey, tenGiaTri])),
);
const levelLabel = (unit: InsuranceUnit) =>
  unitLevels[unit.capDonVi as keyof typeof unitLevels] ?? unit.capDonVi;
const statusLabel = (unit: InsuranceUnit) =>
  unitStatuses[unit.trangThai as keyof typeof unitStatuses] ?? unit.trangThai;
const provinceLabel = (unit: InsuranceUnit) =>
  unit.tenTinhThanh ? (provinceNames.value.get(unit.tenTinhThanh) ?? unit.tenTinhThanh) : '';
const formProps = computed(() => ({
  provinces: provinces.value,
  provincesLoading: provincesLoading.value,
  provincesError: provincesError.value,
  busy: busy.value,
  error: actionError.value,
}));
const detailFields = computed<[string, string | number | null][]>(() => {
  const unit = selected.value;
  if (!unit) return [];
  return [
    ...unitTextFields.map<[string, string | null]>(({ key, label }) => [label, unit[key]]),
    ['ID', unit.id],
    ['Cấp đơn vị', levelLabel(unit)],
    [
      'Đơn vị cha',
      unit.idDonViCha === null
        ? 'Đơn vị gốc'
        : (hierarchy.value.byId.get(unit.idDonViCha)?.tenDonVi ?? '#' + unit.idDonViCha),
    ],
    ['Tỉnh / Thành phố', provinceLabel(unit)],
    ['Trạng thái', statusLabel(unit)],
    ['Ngày hiệu lực', unit.ngayHieuLuc],
    ['Ngày hết hiệu lực', unit.ngayHetHieuLuc],
    ['Thời điểm đồng bộ', unit.ngayDongBo],
    ['Thời điểm tạo', unit.ngayTao],
    ['Thời điểm cập nhật', unit.ngayCapNhat],
  ];
});
const menuItems = [
  {
    label: 'Chỉnh sửa',
    icon: 'pi pi-pencil',
    command: () => selected.value && startEdit(selected.value),
  },
  {
    label: 'Xóa đơn vị',
    icon: 'pi pi-trash',
    command: () => selected.value && startDelete(selected.value),
  },
];

async function loadUnits() {
  listRequest?.abort();
  const request = new AbortController();
  listRequest = request;
  loading.value = true;
  loadError.value = '';
  try {
    const rows = await listInsuranceUnits(request.signal);
    if (request.signal.aborted) return;
    units.value = rows;
    if (!selected.value) {
      const root = hierarchy.value.roots[0]?.data as InsuranceUnit | undefined;
      selectedId.value = root?.id;
      if (root) expandedKeys.value[String(root.id)] = true;
    }
  } catch (cause) {
    if (!request.signal.aborted)
      loadError.value = unitError(cause, 'Không thể tải danh sách đơn vị BHXH.');
  } finally {
    if (!request.signal.aborted) loading.value = false;
  }
}

async function loadProvinces() {
  provincesLoading.value = true;
  provincesError.value = false;
  try {
    provinces.value = await employeeService.masterCodes('03');
  } catch {
    provincesError.value = true;
  } finally {
    provincesLoading.value = false;
  }
}

onMounted(() => {
  void loadUnits();
  void loadProvinces();
});
onBeforeUnmount(() => {
  disposed = true;
  listRequest?.abort();
});

function selectUnit(unit: InsuranceUnit) {
  if (busy.value) return;
  selectedId.value = unit.id;
  editUnit.value = undefined;
  actionError.value = '';
  expandParents(unit);
}

function expandParents(unit: InsuranceUnit) {
  const visited = new Set<number>();
  let parentId = unit.idDonViCha;
  while (parentId != null && !visited.has(parentId)) {
    visited.add(parentId);
    expandedKeys.value[String(parentId)] = true;
    parentId = hierarchy.value.byId.get(parentId)?.idDonViCha ?? null;
  }
}

function startCreate() {
  createParent.value = selected.value;
  actionError.value = '';
  createStep.value = createParent.value ? 'parent' : 'form';
}

function chooseParent(child: boolean) {
  if (!child) createParent.value = undefined;
  createStep.value = 'form';
}

function startEdit(unit: InsuranceUnit) {
  actionError.value = '';
  editUnit.value = unit;
}

function startDelete(unit: InsuranceUnit) {
  actionError.value = '';
  deleteUnit.value = unit;
}

async function save(input: InsuranceUnitInput, id?: number) {
  if (busy.value || !canManage.value) return;
  busy.value = true;
  actionError.value = '';
  notice.value = '';
  try {
    const saved = await saveInsuranceUnit(input, id);
    if (disposed) return;
    units.value = [...units.value.filter((unit) => unit.id !== saved.id), saved];
    createStep.value = undefined;
    editUnit.value = undefined;
    selectedId.value = saved.id;
    expandParents(saved);
    notice.value = id === undefined ? 'Đã thêm đơn vị BHXH.' : 'Đã cập nhật đơn vị BHXH.';
    await loadUnits();
  } catch (cause) {
    actionError.value = unitError(cause, 'Không thể lưu đơn vị BHXH. Vui lòng thử lại.');
  } finally {
    busy.value = false;
  }
}

async function remove() {
  const unit = deleteUnit.value;
  if (!unit || busy.value || !canManage.value) return;
  busy.value = true;
  actionError.value = '';
  notice.value = '';
  try {
    await deleteInsuranceUnit(unit.id);
    if (disposed) return;
    units.value = units.value.filter(({ id }) => id !== unit.id);
    if (selectedId.value === unit.id) selectedId.value = unit.idDonViCha ?? undefined;
    delete expandedKeys.value[String(unit.id)];
    deleteUnit.value = undefined;
    notice.value = 'Đã xóa đơn vị BHXH.';
    await loadUnits();
  } catch (cause) {
    actionError.value = unitError(cause, 'Không thể xóa đơn vị BHXH. Vui lòng thử lại.');
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="bhxh-workspace bhxh-units">
    <RouterLink
      :to="{ name: 'statutory-home', query: { section: 'insurance' } }"
      class="bhxh-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      /> BHXH &amp; Thuế TNCN
    </RouterLink>
    <header class="bhxh-heading">
      <div>
        <span class="bhxh-eyebrow">Bảo hiểm xã hội</span>
        <h1>Đơn vị BHXH</h1>
        <p>Tra cứu và quản lý các đơn vị theo cơ cấu trực thuộc.</p>
      </div>
      <AppButton
        v-if="canManage"
        label="Thêm đơn vị"
        icon="pi pi-plus"
        :disabled="loading || busy || !!loadError || !!editUnit"
        @click="startCreate"
      />
    </header>
    <p
      v-if="notice"
      class="bhxh-notice"
      role="status"
    >
      {{ notice }}
    </p>
    <p
      v-if="loading"
      class="bhxh-state"
      role="status"
    >
      Đang tải danh sách đơn vị BHXH…
    </p>
    <div
      v-else-if="loadError"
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
        @click="loadUnits"
      />
    </div>
    <div
      v-else
      class="bhxh-unit-layout"
    >
      <aside
        class="bhxh-card bhxh-unit-panel"
        aria-labelledby="unit-tree-title"
      >
        <header class="bhxh-card-heading">
          <div>
            <h2 id="unit-tree-title">
              Cơ cấu đơn vị
            </h2>
            <p>{{ units.length }} đơn vị</p>
          </div>
        </header>
        <Tree
          v-if="units.length"
          v-model:expanded-keys="expandedKeys"
          :value="hierarchy.roots"
          :selection-keys="selectionKeys"
          selection-mode="single"
          aria-labelledby="unit-tree-title"
          @node-select="selectUnit($event.data)"
        >
          <template #default="{ node }">
            <span class="bhxh-unit-tree-label">
              {{ node.label }}
              <small>{{ node.data.maDonVi }}</small>
            </span>
          </template>
        </Tree>
        <p
          v-else
          class="bhxh-unit-meta"
        >
          Chưa có đơn vị BHXH.
        </p>
      </aside>

      <section
        class="bhxh-card bhxh-unit-panel"
        aria-labelledby="unit-panel-title"
      >
        <template v-if="editUnit">
          <header class="bhxh-card-heading">
            <div>
              <h2 id="unit-panel-title">
                Chỉnh sửa đơn vị BHXH
              </h2>
              <p>{{ editUnit.tenDonVi }}</p>
            </div>
          </header>
          <InsuranceUnitForm
            :key="editUnit.id"
            v-bind="formProps"
            :unit="editUnit"
            :parent="hierarchy.byId.get(editUnit.idDonViCha ?? -1)"
            @save="save($event, editUnit.id)"
            @cancel="editUnit = undefined"
            @retry-provinces="loadProvinces"
          />
        </template>
        <template v-else-if="selected">
          <header class="bhxh-card-heading">
            <div>
              <h2 id="unit-panel-title">
                {{ selected.tenDonVi }}
              </h2>
              <p>{{ selected.maDonVi }} · {{ levelLabel(selected) }}</p>
            </div>
            <template v-if="canManage">
              <template v-if="children.length">
                <AppButton
                  type="button"
                  icon="pi pi-ellipsis-v"
                  text
                  aria-label="Thao tác với đơn vị đang chọn"
                  aria-haspopup="true"
                  aria-controls="unit-menu"
                  @click="menu?.toggle($event)"
                />
                <Menu
                  id="unit-menu"
                  ref="menu"
                  :model="menuItems"
                  popup
                />
              </template>
              <div
                v-else
                class="bhxh-unit-actions"
              >
                <AppButton
                  label="Chỉnh sửa"
                  icon="pi pi-pencil"
                  outlined
                  @click="startEdit(selected)"
                />
                <AppButton
                  label="Xóa"
                  icon="pi pi-trash"
                  severity="danger"
                  outlined
                  @click="startDelete(selected)"
                />
              </div>
            </template>
          </header>

          <template v-if="children.length">
            <h3 class="bhxh-unit-subtitle">
              Đơn vị trực thuộc ({{ children.length }})
            </h3>
            <div class="bhxh-unit-cards">
              <article
                v-for="child in children"
                :key="child.id"
                class="bhxh-unit-child"
              >
                <button
                  type="button"
                  class="bhxh-unit-link"
                  @click="selectUnit(child)"
                >
                  {{ child.tenDonVi }}
                </button>
                <p class="bhxh-unit-meta">
                  {{ child.maDonVi }} · {{ levelLabel(child) }}
                </p>
                <p
                  v-if="provinceLabel(child)"
                  class="bhxh-unit-meta"
                >
                  {{ provinceLabel(child) }}
                </p>
                <span
                  class="bhxh-unit-status"
                  :class="{ active: child.trangThai === 'ACTIVE' }"
                >{{
                  statusLabel(child)
                }}</span>
                <div
                  v-if="canManage"
                  class="bhxh-unit-actions"
                >
                  <AppButton
                    label="Chỉnh sửa"
                    icon="pi pi-pencil"
                    size="small"
                    text
                    @click="startEdit(child)"
                  />
                  <AppButton
                    label="Xóa"
                    icon="pi pi-trash"
                    severity="danger"
                    size="small"
                    text
                    @click="startDelete(child)"
                  />
                </div>
              </article>
            </div>
          </template>
          <dl
            v-else
            class="bhxh-unit-details"
          >
            <div
              v-for="[label, value] in detailFields"
              :key="label"
            >
              <dt>{{ label }}</dt>
              <dd>{{ value ?? '—' }}</dd>
            </div>
          </dl>
        </template>
        <header
          v-else
          class="bhxh-card-heading"
        >
          <h2 id="unit-panel-title">
            Thông tin đơn vị
          </h2>
          <p>Chưa có đơn vị để hiển thị.</p>
        </header>
      </section>
    </div>

    <Dialog
      :visible="!!createStep"
      :header="createStep === 'parent' ? 'Chọn quan hệ trực thuộc' : 'Thêm đơn vị BHXH'"
      :closable="!busy"
      :close-on-escape="!busy"
      modal
      :style="{ width: createStep === 'parent' ? 'min(92vw, 32rem)' : 'min(92vw, 50rem)' }"
      @update:visible="if (!$event && !busy) createStep = undefined;"
    >
      <template v-if="createStep === 'parent'">
        <p>
          Đơn vị mới có trực thuộc <strong>{{ createParent?.tenDonVi }}</strong> không?
        </p>
        <div class="bhxh-unit-actions">
          <AppButton
            label="Thêm đơn vị gốc"
            outlined
            @click="chooseParent(false)"
          />
          <AppButton
            label="Thêm đơn vị trực thuộc"
            @click="chooseParent(true)"
          />
        </div>
      </template>
      <InsuranceUnitForm
        v-else-if="createStep === 'form'"
        v-bind="formProps"
        :parent="createParent"
        @save="save($event)"
        @cancel="createStep = undefined"
        @retry-provinces="loadProvinces"
      />
    </Dialog>

    <Dialog
      :visible="!!deleteUnit"
      header="Xóa đơn vị BHXH"
      :closable="!busy"
      :close-on-escape="!busy"
      modal
      :style="{ width: 'min(92vw, 32rem)' }"
      @update:visible="if (!$event && !busy) deleteUnit = undefined;"
    >
      <p>
        Bạn có muốn xóa đơn vị <strong>{{ deleteUnit?.tenDonVi }}</strong> ({{
          deleteUnit?.maDonVi
        }})?
      </p>
      <p
        v-if="actionError"
        class="bhxh-error"
        role="alert"
      >
        {{ actionError }}
      </p>
      <template #footer>
        <AppButton
          label="Hủy"
          outlined
          severity="secondary"
          :disabled="busy"
          @click="deleteUnit = undefined"
        />
        <AppButton
          label="Xóa đơn vị"
          icon="pi pi-trash"
          severity="danger"
          :loading="busy"
          @click="remove"
        />
      </template>
    </Dialog>
  </section>
</template>
