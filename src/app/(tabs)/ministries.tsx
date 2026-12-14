import { t } from '@/i18n';
import { ComingSoon } from '@/ui/coming-soon';

export default function MinistriesScreen() {
  return <ComingSoon title={t('tabs.ministries')} subtitle="Groups and ministries" body={t('soon.ministries')} />;
}
