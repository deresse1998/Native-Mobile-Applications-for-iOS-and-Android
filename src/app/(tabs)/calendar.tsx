import { t } from '@/i18n';
import { ComingSoon } from '@/ui/coming-soon';

export default function CalendarScreen() {
  return <ComingSoon title={t('tabs.calendar')} subtitle="Upcoming services and events" body={t('soon.calendar')} />;
}
