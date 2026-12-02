<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppButton from '@/components/common/AppButton.vue';
import { useEmployeeDecisionPermission } from '@/composables/useEmployeeDecisionPermission';
import { useToast } from '@/composables/useToast';
import { employeeDecisionService as service } from '@/services/modules/employee-decision.service';
import DecisionPage from './DecisionPage.vue';
import DecisionStatus from './DecisionStatus.vue';
import DecisionChangesTable from './DecisionChangesTable.vue';
import DecisionApprovalTimeline from './DecisionApprovalTimeline.vue';
import DecisionDocumentPreview from './DecisionDocumentPreview.vue';
import {
  decisionDate,
  decisionMoney,
  incomeDelta,
  decisionToday,
  snapshotInsurance,
} from './decision-domain';
const route = useRoute(),
  router = useRouter(),
  toast = useToast();
const { can } = useEmployeeDecisionPermission();
const decision = computed(() =>
  service.records.value.find((row) => row.id === String(route.params.id)),
);
watch(
  () => route.params.id,
  async (id) => {
    if (id) {
      try {
        await service.get(String(id));
      } catch (error) {
        toast.error(error);
      }
    }
  },
  { immediate: true },
);
const tab = ref(0),
  previewVisible = ref(false);
const tabs = [
  'Tổng quan',
  'Danh sách nhân viên',
  'Nội dung điều chỉnh',
  'Quy trình phê duyệt',
  'Tệp đính kèm',
  'Lịch sử thao tác',
];
function download(id: string) {
  const file = decision.value?.attachments.find((row) => row.id === id);
  if (!file?.data) {
    toast.warning('Tệp mẫu chưa có nội dung tải xuống.');
    return;
  }
  const anchor = document.createElement('a');
  anchor.href = file.data;
  anchor.download = file.name;
  anchor.click();
}
</script>
<template>
  <DecisionPage :title="decision?.title || 'Chi tiết quyết định'" screen="Chi tiết quyết định">
    <template v-if="decision" #actions
      ><AppButton unstyled class="ed-secondary" @click="previewVisible = true"
        >In quyết định</AppButton
      ><AppButton
        v-if="can(decision, 'edit')"
        unstyled
        class="ed-secondary"
        @click="router.push({ name: 'decision-edit', params: { id: decision.id } })"
        >Sửa bản nháp</AppButton
      ><AppButton
        v-if="can(decision, 'approve')"
        unstyled
        class="ed-primary"
        @click="router.push({ name: 'decision-approvals', query: { id: decision.id } })"
        >Chuyển sang Phê duyệt</AppButton
      ><AppButton
        v-if="decision.apiStatus === '04' && can(decision, 'return')"
        label="Yêu cầu điều chỉnh"
        severity="secondary"
        @click="router.push({ name: 'decision-approvals', query: { id: decision.id } })"
      />
      <AppButton
        v-if="can(decision, 'issue')"
        unstyled
        class="ed-primary"
        @click="router.push({ name: 'decision-issue', params: { id: decision.id } })"
        >Ban hành quyết định</AppButton
      ></template
    >
    <p v-if="!decision" class="ed-empty">
      Không tìm thấy quyết định.
      <RouterLink :to="{ name: 'decision-list' }">Về danh sách</RouterLink>.
    </p>
    <div v-else class="ed-stack">
      <section class="ed-card">
        <div class="ed-actions mb-3">
          <strong class="font-mono text-light-primary">{{
            decision.officialCode || decision.code
          }}</strong
          ><DecisionStatus :status="decision.status" />
        </div>
        <div class="ed-actions text-body-sm text-light-on-surface-variant">
          <span>Ngày QĐ: {{ decisionDate(decision.date) }}</span
          ><span>Hiệu lực chung: {{ decisionDate(decision.effectiveDate) }}</span
          ><span>Người lập: {{ decision.creator }}</span
          ><span>Số nhân viên: {{ decision.employeeCount ?? decision.changes.length }}</span>
        </div>
        <p v-if="decision.status === 'Issued'" class="ed-note mt-3">
          Hồ sơ đã ban hành, không sửa trực tiếp.
          {{
            decision.changes.some((row) => row.effectiveDate > decisionToday())
              ? 'Có thay đổi đang chờ ngày hiệu lực.'
              : 'Quyết định đã đến ngày hiệu lực.'
          }}
          Phase hiện tại chỉ quản lý trạng thái; chưa chạy áp dụng nhân sự/lương.
        </p>
      </section>
      <section class="ed-card">
        <nav class="ed-tabs" role="tablist" aria-label="Chi tiết quyết định">
          <button
            v-for="(label, index) in tabs"
            :key="label"
            role="tab"
            :aria-selected="tab === index"
            @click="tab = index"
          >
            {{ label
            }}{{
              index === 1
                ? ' (' + (decision.employeeCount ?? decision.changes.length) + ')'
                : index === 4
                  ? ' (' + decision.attachments.length + ')'
                  : ''
            }}
          </button>
        </nav>
        <div v-if="tab === 0" class="grid grid-cols-12 gap-6">
          <div class="col-span-7">
            <h2 class="font-title text-title-md mb-4">Thông tin nghiệp vụ</h2>
            <div
              class="grid grid-cols-2 gap-4 p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant"
            >
              <div>
                <p class="text-label-sm">Loại quyết định</p>
                <strong>{{ decision.types.join(', ') }}</strong>
              </div>
              <div>
                <p class="text-label-sm">Chênh lệch giá trị cố định</p>
                <strong class="font-mono text-light-primary">{{
                  decisionMoney(incomeDelta(decision))
                }}</strong>
              </div>
              <div class="col-span-2">
                <p class="text-label-sm">Lý do quyết định</p>
                <p class="text-body-md mt-1">{{ decision.reason || '—' }}</p>
              </div>
            </div>
          </div>
          <div class="col-span-5">
            <h2 class="font-title text-title-md mb-4">Trạng thái quyết định</h2>
            <DecisionApprovalTimeline :decision="decision" />
          </div>
        </div>
        <DecisionChangesTable v-if="tab === 1" :changes="decision.changes" />
        <div v-if="tab === 2" class="ed-stack">
          <div v-for="row in decision.changes" :key="row.employeeId">
            <h3 class="text-title-md mb-3">
              {{ row.employeeId }} —
              {{ service.employees.find((person) => person.id === row.employeeId)?.name }}
            </h3>
            <p class="text-body-sm mb-3">
              Hiệu lực: {{ decisionDate(row.effectiveDate) }} · {{ row.before.department }} /
              {{ row.before.position }} → {{ row.after.department }} / {{ row.after.position }}
            </p>
            <div class="ed-scroll">
              <table class="ed-native-table">
                <thead>
                  <tr>
                    <th>Thành phần</th>
                    <th>Tính BHXH</th>
                    <th>Trước thay đổi</th>
                    <th>Sau thay đổi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in row.salaryDetails" :key="item.id || item.thanhPhanLuongId">
                    <td>{{ item.tenThanhPhanLuong || item.maThanhPhanLuong }}</td>
                    <td>{{ item.tinhDongBHXH ? 'Có' : 'Không' }}</td>
                    <td>
                      {{
                        item.donViGiaTriCu === 'P'
                          ? item.giaTriCu + ' %'
                          : decisionMoney(item.giaTriCu)
                      }}
                    </td>
                    <td>
                      {{
                        item.donViGiaTriMoi === 'P'
                          ? item.giaTriMoi + ' %'
                          : decisionMoney(item.giaTriMoi)
                      }}
                    </td>
                  </tr>
                  <tr>
                    <th>BHXH trong các dòng điều chỉnh</th>
                    <td />
                    <td>{{ decisionMoney(snapshotInsurance(row.before)) }}</td>
                    <td>{{ decisionMoney(snapshotInsurance(row.after)) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <DecisionApprovalTimeline v-if="tab === 3" :decision="decision" />
        <div v-if="tab === 4">
          <p v-if="!decision.attachments.length" class="ed-empty">
            Quản lý tệp đính kèm sẽ triển khai ở phase sau.
          </p>
          <div v-for="file in decision.attachments" :key="file.id" class="ed-signed-file mb-3">
            <span class="material-symbols-outlined text-light-error">picture_as_pdf</span>
            <div>
              <strong>{{ file.name }}</strong>
              <p class="text-body-sm text-light-on-surface-variant">
                {{ (file.bytes / 1024).toFixed(1) }} KB · Chưa xác minh chữ ký số
              </p>
            </div>
            <AppButton unstyled class="ed-link" @click="download(file.id)">Tải xuống</AppButton>
          </div>
        </div>
        <ul v-if="tab === 5" class="ed-timeline">
          <li v-for="(event, index) in decision.events" :key="index" class="ed-note">
            <p class="text-label-md">
              {{ new Date(event.at).toLocaleString('vi-VN', { timeZone: 'Asia/Bangkok' }) }} —
              {{ event.actor }}
            </p>
            <p>{{ event.action }} · {{ event.comment || 'Không có nhận xét' }}</p>
          </li>
        </ul>
      </section>
      <DecisionDocumentPreview v-model:visible="previewVisible" :decision="decision" />
    </div>
  </DecisionPage>
</template>
