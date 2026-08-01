import { useCallback, useEffect, useState } from 'react';
import { Mail, MousePointerClick, Plus, Reply, Send, ShieldOff } from 'lucide-react';
import AppShell from '../../components/Layout/AppShell';
import Button from '../../components/UI/Button';
import MetricCard from '../../components/UI/MetricCard';
import TemplateModal from '../../components/Email/TemplateModal';
import EnrollModal from '../../components/Email/EnrollModal';
import SequenceCard from '../../components/Email/SequenceCard';
import { emailService } from '../../services/emailService';

function TemplateCard({ template, onEdit, onDelete }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">{template.name}</p>
          <p className="text-xs text-slate-500">{template.subject}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium capitalize text-slate-600">
          {template.tone ?? 'neutral'}
        </span>
      </div>
      <div className="mt-3 flex gap-2 text-xs">
        <button onClick={() => onEdit(template)} className="font-medium text-brand-700 hover:underline">
          Edit
        </button>
        <button onClick={() => onDelete(template)} className="font-medium text-red-600 hover:underline">
          Delete
        </button>
      </div>
    </div>
  );
}

export default function CampaignsIndex() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [sequences, setSequences] = useState([]);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [enrollSequenceId, setEnrollSequenceId] = useState(null);

  const fetchAll = useCallback(() => {
    emailService.stats().then(setStats);
    emailService.listTemplates().then(setTemplates);
    emailService.listSequences().then(setSequences);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleNewSequence = async () => {
    const name = window.prompt('Sequence name');
    if (!name) return;
    await emailService.createSequence(name);
    fetchAll();
  };

  const handleDeleteTemplate = async (template) => {
    if (!window.confirm(`Delete template "${template.name}"?`)) return;
    await emailService.removeTemplate(template.id);
    fetchAll();
  };

  return (
    <AppShell
      title="Email Campaigns"
      description="Templates, sequences, and outreach performance"
      actions={
        tab === 'templates' ? (
          <Button size="sm" onClick={() => { setEditingTemplate(null); setTemplateModalOpen(true); }}>
            <Plus strokeWidth={1.5} className="size-3.5" />
            New Template
          </Button>
        ) : tab === 'sequences' ? (
          <Button size="sm" onClick={handleNewSequence}>
            <Plus strokeWidth={1.5} className="size-3.5" />
            New Sequence
          </Button>
        ) : null
      }
    >
      <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'templates', label: 'Templates' },
          { key: 'sequences', label: 'Sequences' },
        ].map((t) => (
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

      {tab === 'overview' && stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <MetricCard label="Emails Sent" value={stats.sent} icon={Send} />
          <MetricCard label="Opened" value={stats.opened} icon={Mail} />
          <MetricCard label="Clicked" value={stats.clicked} icon={MousePointerClick} />
          <MetricCard label="Replied" value={stats.replied} icon={Reply} />
          <MetricCard label="Blocked (no consent)" value={stats.blocked_consent} icon={ShieldOff} />
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onEdit={(t) => { setEditingTemplate(t); setTemplateModalOpen(true); }}
              onDelete={handleDeleteTemplate}
            />
          ))}
          {templates.length === 0 && <p className="text-sm text-slate-400">No templates yet.</p>}
        </div>
      )}

      {tab === 'sequences' && (
        <div className="space-y-4">
          {sequences.map((sequence) => (
            <SequenceCard
              key={sequence.id}
              sequence={sequence}
              templates={templates}
              onChanged={fetchAll}
              onEnroll={setEnrollSequenceId}
            />
          ))}
          {sequences.length === 0 && <p className="text-sm text-slate-400">No sequences yet.</p>}
        </div>
      )}

      <TemplateModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        onSaved={fetchAll}
        template={editingTemplate}
      />
      <EnrollModal
        open={enrollSequenceId !== null}
        onClose={() => setEnrollSequenceId(null)}
        onEnrolled={fetchAll}
        sequenceId={enrollSequenceId}
      />
    </AppShell>
  );
}
