<script setup lang="ts">
import { ref } from 'vue';
import type { AttendanceCheckDetail } from './phase-one.service';

const props = defineProps<{
  rows: AttendanceCheckDetail[];
  dayLabel: string;
  formatDate: (value?: string | null) => string;
}>();
const emit = defineEmits<{ detail: [row: AttendanceCheckDetail] }>();
const pageSize = 20;
const visibleCount = ref(pageSize);

function booleanLabel(value: number | boolean | null, yes = 'Có', no = 'Không') {
  return typeof value === 'boolean' ? (value ? yes : no) : value;
}

function entryFields(row: AttendanceCheckDetail) {
  const gender = row.gioiTinh?.trim().toUpperCase();
  return [
    ['Kết quả', booleanLabel(row.congDat, 'Công đạt', 'Công không đạt')],
    ['Bộ phận', row.tenBoPhan],
    ['Mã bộ phận', row.maBoPhan],
    ['Giới tính', gender === 'M' ? 'Nam' : gender === 'F' ? 'Nữ' : row.gioiTinh],
    ['Ngày sinh', props.formatDate(row.ngaySinh)],
    ['Phút đi trễ', row.soPhutTre],
    ['Phút về sớm', row.soPhutVeSom],
    ['Mã lỗi', row.maLoi && [row.maLoi, row.noiDungQuyTac].filter(Boolean).join(' · ')],
    ['Mã cảnh báo', row.maCanhBao && [row.maCanhBao, row.noiDungQuyTac].filter(Boolean).join(' · ')],
    ['Bổ sung ca', booleanLabel(row.boSungCa)],
    ['Bổ sung công', booleanLabel(row.boSungCong)],
    ['Bổ sung tăng ca', booleanLabel(row.boSungTangCa)],
    ['Khấu trừ lương', booleanLabel(row.coBiTruLuong)],
    ['Ngày kiểm tra', props.formatDate(row.ngayKiemTra)],
    ['ID công trong kết quả đối soát', row.bangChamCongNgayId],
    ['ID bổ sung phép', row.boSungNghiPhepRefId],
    ['ID tăng ca', row.tangCaRefId],
    ['ID lần kiểm tra', row.kiemTraKyCongId],
    ['ID chi tiết kiểm tra', row.kiemTraKyCongDetailId],
  ] as const;
}
</script>

<template>
  <section
    class="recon-day-details"
    :aria-label="'Chi tiết ngày ' + dayLabel"
  >
    <header>
      <h4>{{ dayLabel }}</h4>
      <span>{{ rows.length }} bản ghi công</span>
    </header>

    <details
      v-for="row in rows.slice(0, visibleCount)"
      :key="row.kiemTraKyCongDetailId"
      :open="rows.length === 1"
    >
      <summary>
        <span class="recon-day-person">
          <strong>{{ row.hoTen || row.maNhanVien }}</strong>
          <span>{{ [row.maNhanVien, row.tenBoPhan || row.maBoPhan, row.maCa].filter(Boolean).join(' · ') }}</span>
        </span>
        <span
          v-if="row.maLoi || row.maCanhBao"
          class="recon-day-code"
        >
          {{ [row.maLoi, row.maCanhBao].filter(Boolean).join(' · ') }}
        </span>
        <i
          class="pi pi-chevron-down"
          aria-hidden="true"
        />
      </summary>
      <div class="recon-day-entry">
        <dl>
          <div
            v-for="[label, value] in entryFields(row)"
            :key="label"
          >
            <dt>{{ label }}</dt>
            <dd>{{ value === '' ? '—' : value ?? '—' }}</dd>
          </div>
        </dl>
        <button
          type="button"
          class="recon-day-link"
          @click="emit('detail', row)"
        >
          Xem chi tiết công ngày <i
            class="pi pi-arrow-right"
            aria-hidden="true"
          />
        </button>
      </div>
    </details>

    <button
      v-if="visibleCount < rows.length"
      type="button"
      class="recon-day-link"
      @click="visibleCount += pageSize"
    >
      Xem thêm {{ Math.min(pageSize, rows.length - visibleCount) }} bản ghi
    </button>
  </section>
</template>

<style scoped>
.recon-day-details {
  display: grid;
  gap: 8px;
  min-width: 0;
  padding: clamp(8px, 2vw, 14px);
  border: 1px solid var(--calendar-line);
  border-radius: 10px;
  background: var(--calendar-fill);
  font-size: 14px;
}
.recon-day-details header {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  color: var(--calendar-ink);
}
.recon-day-details h4 {
  margin: 0;
  font-size: 16px;
}
.recon-day-details details {
  min-width: 0;
  border: 1px solid var(--rc-border);
  border-radius: 8px;
  background: var(--rc-bg);
}
.recon-day-details summary {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  list-style: none;
  cursor: pointer;
}
.recon-day-details summary::-webkit-details-marker {
  display: none;
}
.recon-day-person {
  display: grid;
  flex: 1 1 auto;
  gap: 3px;
  min-width: 0;
  overflow-wrap: anywhere;
}
.recon-day-person span {
  color: var(--rc-muted);
}
.recon-day-code {
  max-width: 32%;
  padding: 3px 7px;
  border-radius: 5px;
  background: var(--calendar-fill);
  color: var(--calendar-ink);
  font-weight: 650;
  overflow-wrap: anywhere;
}
.recon-day-details summary i {
  color: var(--calendar-ink);
}
.recon-day-details details[open] summary i {
  transform: rotate(180deg);
}
.recon-day-entry {
  padding: 12px;
  border-top: 1px solid var(--rc-border);
}
.recon-day-entry dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 155px), 1fr));
  gap: 10px 14px;
  margin: 0 0 12px;
}
.recon-day-entry dl > div {
  min-width: 0;
  overflow-wrap: anywhere;
}
.recon-day-entry dt {
  color: var(--rc-muted);
}
.recon-day-entry dd {
  margin: 2px 0 0;
  font-weight: 650;
}
.recon-day-link {
  justify-self: start;
  min-height: 38px;
  padding: 6px 9px;
  border: 1px solid var(--calendar-line);
  border-radius: 6px;
  background: var(--rc-bg);
  color: var(--calendar-ink);
  font: inherit;
  font-weight: 650;
  text-align: left;
  cursor: pointer;
}
.recon-day-link:hover {
  text-decoration: underline;
}
</style>
