import { useState } from 'react';
import AppShell from '../../components/Layout/AppShell';
import SecurityTab from '../../components/Settings/SecurityTab';
import ApiKeysTab from '../../components/Settings/ApiKeysTab';
import TeamTab from '../../components/Settings/TeamTab';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsIndex() {
  const { canManageUsers } = useAuth();
  const [tab, setTab] = useState('security');

  const tabs = [
    { key: 'security', label: 'Security' },
    { key: 'api-keys', label: 'API Keys' },
    ...(canManageUsers ? [{ key: 'team', label: 'Team' }] : []),
  ];

  return (
    <AppShell title="Settings" description="Security, API access, and team management">
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              tab === t.key ? 'border-brand-700 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'security' && <SecurityTab />}
      {tab === 'api-keys' && <ApiKeysTab />}
      {tab === 'team' && canManageUsers && <TeamTab />}
    </AppShell>
  );
}
