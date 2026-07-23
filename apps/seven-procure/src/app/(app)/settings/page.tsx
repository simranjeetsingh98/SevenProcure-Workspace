'use client';

import { useSettingsStore } from '@/store/settings.store';
import { SettingsNav } from '@/components/settings/SettingsNav';
import { SimpleList } from '@/components/settings/SimpleList';
import { StrategiesTable } from '@/components/settings/StrategiesTable';
import { EmailRules } from '@/components/settings/EmailRules';
import { NotificationRulesTable } from '@/components/settings/NotificationRulesTable';
import { UsersTable } from '@/components/settings/UsersTable';
import { RolesGrid } from '@/components/settings/RolesGrid';
import { AuditLogTable } from '@/components/settings/AuditLogTable';
import { Branding } from '@/components/settings/Branding';

const SIMPLE_LIST_SECTIONS = ['categories', 'businessunits', 'expenditure', 'statuses', 'customfields', 'materialtemplates'];

export default function SettingsPage() {
  const section = useSettingsStore((s) => s.section);

  return (
    <div className="flex gap-6 items-start">
      <SettingsNav />
      <div className="flex-1 min-w-0">
        {SIMPLE_LIST_SECTIONS.includes(section) && <SimpleList listKey={section} />}
        {section === 'strategies' && <StrategiesTable />}
        {section === 'email' && <EmailRules />}
        {section === 'notifications' && <NotificationRulesTable />}
        {section === 'users' && <UsersTable />}
        {section === 'roles' && <RolesGrid />}
        {section === 'audit' && <AuditLogTable />}
        {section === 'branding' && <Branding />}
      </div>
    </div>
  );
}
