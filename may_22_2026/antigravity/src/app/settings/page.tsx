import { getSettings } from '@/lib/actions';
import SettingsDashboard from './SettingsDashboard';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const settings = await getSettings();
  return <SettingsDashboard initialSettings={settings} />;
}
