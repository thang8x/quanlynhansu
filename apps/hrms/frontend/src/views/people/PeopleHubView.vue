<script setup lang="ts">
import { computed } from 'vue';
import { usePermission } from '@/composables/usePermission';
import { modules } from '@/constants/modules';

const permission = usePermission();
const descriptions: Record<string, string> = {
  'tuyen-dung': 'Theo dõi hồ sơ ứng viên và quy trình tiếp nhận.',
  'employee-decisions':
    'Điều chuyển, bổ nhiệm, điều chỉnh lương, phê duyệt và lịch sử nhân sự (prototype).',
  employees: 'Tra cứu hồ sơ, thông tin công việc và nhân sự.',
  contracts: 'Quản lý hợp đồng, mức lương và thời hạn.',
  departments: 'Quản lý các bộ phận trong tổ chức.',
  positions: 'Quản lý chức danh và vị trí công việc.',
  'contract-types': 'Cấu hình các loại hợp đồng lao động.',
  'allowance-types': 'Quản lý danh mục phụ cấp.',
};
const icons: Record<string, string> = {
  'tuyen-dung': 'pi-user-plus',
  employees: 'pi-users',
  'employee-decisions': 'pi-directions-alt',
  contracts: 'pi-file-edit',
  departments: 'pi-sitemap',
  positions: 'pi-briefcase',
  'contract-types': 'pi-tags',
  'allowance-types': 'pi-wallet',
};
const routes: Record<string, string> = {
  'tuyen-dung': '/tuyen-dung',
  employees: '/employees',
  'employee-decisions': '/employee-decisions',
  contracts: '/contracts',
  departments: '/departments',
  positions: '/positions',
  'contract-types': '/contract-types',
  'allowance-types': '/allowance-types',
};
const sections = computed(() => {
  const available = modules.filter(
    (module) => module.group === 'people' && permission.can(module.key),
  );
  const core = ['employees', 'contracts', 'employee-decisions', 'tuyen-dung'].flatMap((key) => {
    const module = available.find((item) => item.key === key);
    return module
      ? [
          {
            ...module,
            description: descriptions[module.key],
            path: routes[module.key],
          },
        ]
      : [];
  });
  const contractModule = modules.find((module) => module.key === 'contracts');
  if (permission.can('contracts') && contractModule)
    core.splice(2, 0, {
      ...contractModule,
      key: 'contract-expiry',
      description: 'Theo dõi các hợp đồng sẽ hết hạn trong 30 ngày tới.',
      path: '/contracts/expiry',
    });

  const organization = available
    .filter((module) => ['departments', 'positions'].includes(module.key))
    .map((module) => ({
      ...module,
      description: descriptions[module.key],
      path: routes[module.key],
    }));
  const catalogs = available
    .filter((module) => ['contract-types', 'allowance-types'].includes(module.key))
    .map((module) => ({
      ...module,
      description: descriptions[module.key],
      path: routes[module.key],
    }));

  return [
    { key: 'workforce', title: 'Nghiệp vụ nhân sự', cards: core },
    { key: 'organization', title: 'Cơ cấu tổ chức', cards: organization },
    { key: 'catalogs', title: 'Danh mục', cards: catalogs },
  ].filter((section) => section.cards.length);
});
</script>

<template>
  <section class="people-hub">
    <header class="page-heading">
      <div>
        <div class="eyebrow">Không gian làm việc / Nhân sự</div>
        <h1>Nhân sự</h1>
        <p>Truy cập nhanh hồ sơ nhân viên, hợp đồng và các danh mục nhân sự.</p>
      </div>
    </header>

    <section
      v-for="section in sections"
      :key="section.key"
      class="people-section"
      :aria-labelledby="'people-section-' + section.key"
    >
      <div class="people-section-heading">
        <h2 :id="'people-section-' + section.key">
          {{ section.title }}
        </h2>
        <span>{{ section.cards.length }} mục</span>
      </div>
      <div class="people-card-grid">
        <RouterLink
          v-for="card in section.cards"
          :key="card.key"
          :to="card.path"
          class="people-card"
        >
          <span class="people-card-icon">
            <i :class="['pi', icons[card.key === 'contract-expiry' ? 'contracts' : card.key]]" />
          </span>
          <span class="people-card-content">
            <strong>
              {{
                card.key === 'contract-expiry' ? 'Hợp đồng sắp hết hạn' : $t('modules.' + card.key)
              }}
            </strong>
            <span>{{ card.description }}</span>
          </span>
          <i class="pi pi-arrow-up-right people-card-arrow" aria-hidden="true" />
        </RouterLink>
      </div>
    </section>
  </section>
</template>

<style scoped>
.people-section {
  margin-top: 28px;
}

.people-section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.people-section-heading h2 {
  margin: 0;
  font-size: 15px;
}

.people-section-heading > span {
  color: var(--muted);
  font-size: 12px;
}

.people-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 14px;
}

.people-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  min-height: 122px;
  padding: 18px;
  color: inherit;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: 0 1px 2px #00000008;
  transition:
    border-color 140ms ease,
    box-shadow 140ms ease,
    transform 140ms ease;
}

.people-card:hover {
  border-color: #9dc5e8;
  box-shadow: 0 6px 18px #13395b12;
  transform: translateY(-2px);
}

.people-card-icon {
  display: grid;
  flex: 0 0 42px;
  width: 42px;
  height: 42px;
  place-items: center;
  color: var(--accent);
  background: #eaf3fc;
  border-radius: 9px;
  font-size: 17px;
}

.people-card-content {
  display: grid;
  flex: 1;
  gap: 7px;
  min-width: 0;
}

.people-card-content strong {
  font-size: 14px;
  font-weight: 600;
}

.people-card-content > span {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.55;
}

.people-card-arrow {
  margin-top: 3px;
  color: #788493;
  font-size: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .people-card {
    transition: none;
  }
}
</style>
