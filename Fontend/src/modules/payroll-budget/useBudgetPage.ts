import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { isPayrollMonth, payrollMonth } from '@/views/payroll/payroll-preview';
import { latestVersion } from './budget';
import { useBudgetPrototype } from './budget.store';
export function useBudgetPage() {
  const route = useRoute();
  const store = useBudgetPrototype();
  const current = payrollMonth();
  const period = computed(() =>
    isPayrollMonth(route.query.period) ? route.query.period : current,
  );
  const document = computed(() =>
    route.params.id
      ? store.documents.value.find((doc) => doc.id === route.params.id)
      : store.documents.value.find((doc) => doc.period === period.value),
  );
  const version = computed(() => {
    const doc = document.value;
    if (!doc) return undefined;
    if (route.query.version != null)
      return doc.versions.find((item) => String(item.number) === route.query.version);
    return latestVersion(doc);
  });
  return { route, store, current, period, document, version };
}
