import { t } from '@/i18n';
import { ComingSoon } from '@/ui/coming-soon';

export default function AlertsScreen() {
  return <ComingSoon title={t('tabs.alerts')} subtitle="What's new from your church" body={t('soon.alerts')} />;
}
