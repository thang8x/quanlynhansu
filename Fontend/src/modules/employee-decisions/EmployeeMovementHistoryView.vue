<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import DecisionPage from './DecisionPage.vue';
import { clone, decisionDate, decisionMoney, decisionToday } from './decision-domain';
const route = useRoute(),
  router = useRouter();
const employeeId = ref(String(route.query.employee || service.employees[0]?.id || '')),
  selected = ref('');
const employee = computed(() => service.employees.find((row) => row.id === employeeId.value));
const milestones = computed(() => {
  const person = employee.value;
  if (!person) return [];
  const rows = service.records.value
    .filter((doc) => doc.status === 'Issued')
    .flatMap((doc) =>
      doc.changes
        .filter((row) => row.employeeId === person.id)
        .map((row) => ({
          key: doc.id,
          id: doc.id,
          date: row.effectiveDate,
          code: doc.officialCode || doc.code,
          title: doc.title,
          before: clone(row.before),
          after: clone(row.after),
          salaryDetails: clone(row.salaryDetails || []),
        })),
    );
  return rows.sort((a, b) => b.date.localeCompare(a.date));
});
const current = computed(
  () => milestones.value.find((row) => row.key === selected.value) || milestones.value[0],
);
watch(employeeId, () => {
  selected.value = '';
});
const fields = computed(() => {
  const row = current.value;
  if (!row) return [];
  return [
    { label: 'Bộ phận', before: row.before.department, after: row.after.department },
    { label: 'Chức vụ', before: row.before.position, after: row.after.position },
    ...row.salaryDetails.map((item) => ({
      label: item.tenThanhPhanLuong || item.maThanhPhanLuong || item.thanhPhanLuongId,
      before: item.donViGiaTriCu === 'P' ? item.giaTriCu + ' %' : decisionMoney(item.giaTriCu),
      after: item.donViGiaTriMoi === 'P' ? item.giaTriMoi + ' %' : decisionMoney(item.giaTriMoi),
    })),
  ];
});
</script>
<template>
  <DecisionPage
    title="Tra cứu Lịch sử Thay đổi Nhân sự"
    screen="Lịch sử thay đổi nhân sự"
    subtitle="Tra cứu nội dung dự kiến theo quyết định đã ban hành. Phase hiện tại chưa thực hiện áp dụng công tác/lương."
  >
    <div class="ed-stack">
      <label class="ed-field" style="max-width: 460px"
        >Nhân viên mẫu<select v-model="employeeId">
          <option v-for="person in service.employees" :key="person.id" :value="person.id">
            {{ person.id }} — {{ person.name }} ({{ person.snapshot.department }})
          </option>
        </select></label
      >
      <p v-if="!employee" class="ed-empty">Không có nhân viên này trong bộ dữ liệu mẫu.</p>
      <section v-else class="grid grid-cols-12 gap-6 items-start">
        <div class="col-span-5 ed-card">
          <h2 class="text-title-md mb-4">Dòng thời gian biến động — {{ employeeId }}</h2>
          <ul class="ed-timeline">
            <li v-for="row in milestones" :key="row.key">
              <button :class="{ active: current?.key === row.key }" @click="selected = row.key">
                <strong class="font-mono text-light-primary">{{ decisionDate(row.date) }}</strong>
                <p class="text-label-md mt-1">{{ row.title }}</p>
                <p class="text-body-sm text-light-on-surface-variant mt-1">{{ row.code }}</p>
                <p v-if="row.date > decisionToday()" class="text-body-sm text-warning mt-1">
                  Đã ban hành · Chờ ngày hiệu lực
                </p>
              </button>
            </li>
          </ul>
        </div>
        <div v-if="current" class="col-span-7 ed-card">
          <div class="flex items-start justify-between gap-3 mb-4">
            <div>
              <p class="font-mono text-light-primary">
                {{ decisionDate(current.date) }} · {{ current.code }}
              </p>
              <h2 class="text-title-md mt-1">{{ current.title }}</h2>
            </div>
            <button
              v-if="current.id"
              class="ed-link"
              @click="router.push({ name: 'decision-detail', params: { id: current.id } })"
            >
              Xem quyết định gốc
            </button>
          </div>
          <p v-if="current.date > decisionToday()" class="ed-note mb-4">
            Quyết định chưa tới ngày hiệu lực; việc áp dụng công tác/lương sẽ triển khai ở phase
            sau.
          </p>
          <div class="ed-scroll">
            <table class="ed-native-table">
              <thead>
                <tr>
                  <th>Thông tin</th>
                  <th>Trước thay đổi</th>
                  <th>Sau thay đổi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in fields" :key="row.label">
                  <td>{{ row.label }}</td>
                  <td class="font-mono">{{ row.before }}</td>
                  <td class="font-mono text-light-primary font-semibold">{{ row.after }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-body-sm text-light-on-surface-variant mt-3">
            Chỉ đọc · Không dùng lịch sử kinh nghiệm/quan hệ gia đình để thay thế lịch sử quyết
            định.
          </p>
        </div>
      </section>
    </div>
  </DecisionPage>
</template>
