<script setup lang="ts">
import { ref, watch } from 'vue';
import AppButton from '@/components/common/AppButton.vue';
import { usePermission } from '@/composables/usePermission';
import InsuranceRateDrawer from './InsuranceRateDrawer.vue';
import {
  contributionGroups,
  formatRate,
  formatRateDate,
  insuranceTypes,
  parseRate,
  rateField,
  totalRate,
} from './insurance-rates';
import { InsuranceRateError, listInsuranceRates } from './insurance-rates.service';
import './insurance-rates.css';

const permission = usePermission();
const status = ref('');
const date = ref('');
const pageIndex = ref(1);
const pageSize = ref(20);
const refresh = ref(0);
const result = ref<Awaited<ReturnType<typeof listInsuranceRates>>>();
const loading = ref(true);
const error = ref('');
const notice = ref('');
const drawer = ref<{ mode: 'create' | 'edit' | 'view' | 'delete'; id?: number }>();

watch([status, date, pageSize], () => (pageIndex.value = 1), { flush: 'sync' });
watch(
  [status, date, pageIndex, pageSize, refresh],
  async ([applied, day, index, size], _, onCleanup) => {
    let current = true;
    onCleanup(() => (current = false));
    loading.value = true;
    error.value = '';
    try {
      const page = await listInsuranceRates({
        apDung: applied ? applied === 'active' : null,
        ngay: day || null,
        pageIndex: index,
        pageSize: size,
      });
      if (!current) return;
      if (index > Math.max(1, page.totalPages)) {
        pageIndex.value = Math.max(1, page.totalPages);
        return;
      }
      result.value = page;
      loading.value = false;
    } catch (cause) {
      if (!current) return;
      error.value =
        cause instanceof InsuranceRateError ? cause.message : 'Không thể tải danh sách cấu hình.';
      loading.value = false;
    }
  },
  { immediate: true },
);

function clearFilters() {
  status.value = '';
  date.value = '';
}

function changed(message: string) {
  if (drawer.value?.mode === 'create') pageIndex.value = 1;
  drawer.value = undefined;
  notice.value = message;
  refresh.value++;
}
</script>

<template>
  <section
    class="insurance-rates"
    aria-labelledby="insurance-rate-title"
  >
    <RouterLink
      :to="{ name: 'statutory-home', query: { section: 'insurance' } }"
      class="rate-back"
    >
      <i
        class="pi pi-arrow-left"
        aria-hidden="true"
      />
      BHXH &amp; Thuế TNCN
    </RouterLink>
    <header class="insurance-rate-heading">
      <div>
        <span class="rate-eyebrow"><i
          class="pi pi-shield"
          aria-hidden="true"
        /> Bảo hiểm xã hội</span>
        <h1 id="insurance-rate-title">
          Cấu hình tỷ lệ đóng bảo hiểm
        </h1>
        <p>Quản lý tỷ lệ đóng của doanh nghiệp và người lao động theo thời gian áp dụng.</p>
      </div>
      <AppButton
        v-if="permission.can('insurance', 'create')"
        label="Thêm cấu hình"
        icon="pi pi-plus"
        @click="drawer = { mode: 'create' }"
      />
    </header>

    <div
      v-if="notice"
      class="rate-notice"
      role="status"
    >
      <i
        class="pi pi-check-circle"
        aria-hidden="true"
      /> {{ notice }}
    </div>

    <section
      class="rate-list-card"
      aria-labelledby="rate-list-heading"
      :aria-busy="loading"
    >
      <div class="rate-list-toolbar">
        <div>
          <h2 id="rate-list-heading">
            Danh sách cấu hình
          </h2>
          <p v-if="!loading && !error && result">
            {{ result.totalRecords }} cấu hình
          </p>
        </div>
        <div class="rate-filters">
          <label>
            Trạng thái
            <select v-model="status">
              <option value="">Tất cả trạng thái</option>
              <option value="active">Áp dụng</option>
              <option value="inactive">Không áp dụng</option>
            </select>
          </label>
          <label>
            Hiệu lực tại ngày
            <input
              v-model="date"
              type="date"
            >
          </label>
          <AppButton
            v-if="status || date"
            label="Xóa bộ lọc"
            severity="secondary"
            text
            @click="clearFilters"
          />
        </div>
      </div>

      <p
        v-if="loading"
        class="insurance-state"
        role="status"
      >
        <i
          class="pi pi-spin pi-spinner"
          aria-hidden="true"
        /> Đang tải danh sách…
      </p>
      <div
        v-else-if="error"
        class="insurance-state"
      >
        <p role="alert">
          {{ error }}
        </p>
        <AppButton
          label="Thử lại"
          icon="pi pi-refresh"
          outlined
          @click="refresh++"
        />
      </div>
      <div
        v-else-if="!result?.items.length"
        class="insurance-state"
      >
        <i
          class="pi pi-inbox"
          aria-hidden="true"
        />
        <p>
          {{
            status || date
              ? 'Không tìm thấy cấu hình phù hợp với bộ lọc.'
              : 'Chưa có cấu hình tỷ lệ đóng.'
          }}
        </p>
      </div>
      <template v-else>
        <div
          class="rate-list-scroll"
          tabindex="0"
          role="region"
          aria-label="Bảng tỷ lệ đóng bảo hiểm"
        >
          <table class="rate-list-table">
            <colgroup span="2" />
            <colgroup
              v-for="group in contributionGroups"
              :key="group.code"
              span="4"
            />
            <colgroup span="3" />
            <thead>
              <tr>
                <th
                  scope="col"
                  rowspan="2"
                >
                  Cấu hình
                </th>
                <th
                  scope="col"
                  rowspan="2"
                >
                  Thời gian áp dụng
                </th>
                <th
                  v-for="group in contributionGroups"
                  :key="group.code"
                  scope="colgroup"
                  colspan="4"
                >
                  <i
                    :class="['pi', group.icon]"
                    aria-hidden="true"
                  /> {{ group.label }}
                </th>
                <th
                  scope="col"
                  rowspan="2"
                >
                  Tổng đóng
                </th>
                <th
                  scope="col"
                  rowspan="2"
                >
                  Trạng thái
                </th>
                <th
                  scope="col"
                  rowspan="2"
                >
                  Thao tác
                </th>
              </tr>
              <tr>
                <template
                  v-for="group in contributionGroups"
                  :key="group.code"
                >
                  <th
                    v-for="insurance in insuranceTypes"
                    :key="insurance.code"
                    scope="col"
                  >
                    <abbr :title="insurance.label">{{ insurance.code }}</abbr>
                  </th>
                  <th scope="col">
                    Cộng
                  </th>
                </template>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in result.items"
                :key="row.maCauHinh"
              >
                <th scope="row">
                  <button
                    type="button"
                    class="rate-id"
                    @click="drawer = { mode: 'view', id: row.maCauHinh }"
                  >
                    #{{ row.maCauHinh }}
                  </button>
                </th>
                <td class="rate-date-cell">
                  <strong>{{ formatRateDate(row.tuNgay) }}</strong>
                  <small>{{
                    row.denNgay ? 'đến ' + formatRateDate(row.denNgay) : 'Không giới hạn'
                  }}</small>
                </td>
                <template
                  v-for="group in contributionGroups"
                  :key="group.code"
                >
                  <td
                    v-for="insurance in insuranceTypes"
                    :key="insurance.code"
                    class="rate-numeric"
                  >
                    {{ formatRate(parseRate(row[rateField(group.code, insurance.code)])) }}
                  </td>
                  <td class="rate-numeric rate-subtotal">
                    {{ formatRate(totalRate(row, group.code)) }}
                  </td>
                </template>
                <td class="rate-numeric rate-total-cell">
                  {{ formatRate(totalRate(row, 'DN', 'NLD')) }}
                </td>
                <td>
                  <span
                    class="rate-badge"
                    :class="{ 'is-applied': row.apDung }"
                  >{{
                    row.apDung ? 'Áp dụng' : 'Không áp dụng'
                  }}</span>
                </td>
                <td>
                  <div class="rate-row-actions">
                    <AppButton
                      icon="pi pi-eye"
                      :aria-label="`Xem cấu hình #${row.maCauHinh}`"
                      title="Xem chi tiết"
                      size="small"
                      text
                      @click="drawer = { mode: 'view', id: row.maCauHinh }"
                    />
                    <AppButton
                      v-if="permission.can('insurance', 'edit')"
                      icon="pi pi-pencil"
                      :aria-label="`Sửa cấu hình #${row.maCauHinh}`"
                      title="Chỉnh sửa"
                      size="small"
                      text
                      @click="drawer = { mode: 'edit', id: row.maCauHinh }"
                    />
                    <AppButton
                      v-if="permission.can('insurance', 'delete')"
                      icon="pi pi-trash"
                      :aria-label="`Xóa cấu hình #${row.maCauHinh}`"
                      title="Xóa cấu hình"
                      size="small"
                      severity="danger"
                      text
                      @click="drawer = { mode: 'delete', id: row.maCauHinh }"
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <nav
          class="rate-pagination"
          aria-label="Phân trang cấu hình"
        >
          <label>
            Số dòng mỗi trang
            <select v-model.number="pageSize">
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
            </select>
          </label>
          <div>
            <AppButton
              icon="pi pi-chevron-left"
              aria-label="Trang trước"
              severity="secondary"
              size="small"
              text
              :disabled="pageIndex <= 1"
              @click="pageIndex--"
            />
            <span>Trang {{ pageIndex }} / {{ result.totalPages }}</span>
            <AppButton
              icon="pi pi-chevron-right"
              aria-label="Trang sau"
              severity="secondary"
              size="small"
              text
              :disabled="pageIndex >= result.totalPages"
              @click="pageIndex++"
            />
          </div>
        </nav>
      </template>
    </section>

    <ul
      class="rate-legend"
      aria-label="Chú giải loại bảo hiểm"
    >
      <li
        v-for="insurance in insuranceTypes"
        :key="insurance.code"
      >
        <strong>{{ insurance.code }}</strong> {{ insurance.label }}
      </li>
    </ul>
    <InsuranceRateDrawer
      v-if="drawer"
      v-bind="drawer"
      @close="drawer = undefined"
      @changed="changed"
    />
  </section>
</template>
