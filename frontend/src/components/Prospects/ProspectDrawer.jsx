import { useEffect, useState } from 'react';
import { ArrowRightLeft, Building2, FileText, Globe, Link2, Mail, Phone, Upload as UploadIcon } from 'lucide-react';
import Drawer from '../UI/Drawer';
import Badge from '../UI/Badge';
import Select from '../UI/Select';
import TagInput from './TagInput';
import { prospectService } from '../../services/prospectService';
import { STAGES, scoreColor, sourceLabel, stageColor, stageLabel } from '../../lib/prospectMeta';

const TYPE_ICON = {
  note: FileText,
  email: Mail,
  call: Phone,
  stage_change: ArrowRightLeft,
  import: UploadIcon,
};

export default function ProspectDrawer({ prospectId, open, onClose, onUpdated }) {
  const [prospect, setProspect] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savingStage, setSavingStage] = useState(false);

  useEffect(() => {
    if (!open || !prospectId) return;

    setLoading(true);
    prospectService
      .get(prospectId)
      .then(setProspect)
      .finally(() => setLoading(false));
  }, [open, prospectId]);

  const handleStageChange = async (stage) => {
    setSavingStage(true);
    try {
      const updated = await prospectService.update(prospect.id, { stage });
      setProspect((prev) => ({ ...prev, stage: updated.stage }));
      onUpdated?.();
    } finally {
      setSavingStage(false);
    }
  };

  const handleTagsChange = async (tagNames) => {
    const updated = await prospectService.update(prospect.id, { tags: tagNames });
    setProspect((prev) => ({ ...prev, tags: updated.tags }));
    onUpdated?.();
  };

  return (
    <Drawer open={open} onClose={onClose} title={prospect?.full_name ?? 'Prospect'} subtitle={prospect?.job_title}>
      {loading || !prospect ? (
        <div className="flex h-40 items-center justify-center text-sm text-slate-400">Loading&hellip;</div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={scoreColor(prospect.score)}>Score {prospect.score}</Badge>
            <Badge color={stageColor(prospect.stage)} dot>
              {stageLabel(prospect.stage)}
            </Badge>
            <Badge color="slate">{sourceLabel(prospect.source)}</Badge>
            {prospect.gdpr_consent ? (
              <Badge color="green">GDPR Consented</Badge>
            ) : (
              <Badge color="red">No GDPR Consent</Badge>
            )}
          </div>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</h3>
            <div className="space-y-2 text-sm text-slate-700">
              {prospect.email && (
                <p className="flex items-center gap-2">
                  <Mail strokeWidth={1.5} className="size-4 text-slate-400" /> {prospect.email}
                </p>
              )}
              {prospect.phone && (
                <p className="flex items-center gap-2">
                  <Phone strokeWidth={1.5} className="size-4 text-slate-400" /> {prospect.phone}
                </p>
              )}
              {prospect.company_name && (
                <p className="flex items-center gap-2">
                  <Building2 strokeWidth={1.5} className="size-4 text-slate-400" /> {prospect.company_name}
                </p>
              )}
              {prospect.company_website && (
                <p className="flex items-center gap-2">
                  <Globe strokeWidth={1.5} className="size-4 text-slate-400" />
                  <a
                    href={prospect.company_website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-700 hover:underline"
                  >
                    {prospect.company_website}
                  </a>
                </p>
              )}
              {prospect.linkedin_url && (
                <p className="flex items-center gap-2">
                  <Link2 strokeWidth={1.5} className="size-4 text-slate-400" />
                  <a
                    href={prospect.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-700 hover:underline"
                  >
                    {prospect.linkedin_url}
                  </a>
                </p>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Tags</h3>
            <TagInput value={(prospect.tags ?? []).map((t) => t.name)} onChange={handleTagsChange} label={null} />
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Stage</h3>
            <Select value={prospect.stage} onChange={(e) => handleStageChange(e.target.value)} disabled={savingStage}>
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stageLabel(stage)}
                </option>
              ))}
            </Select>
          </section>

          {prospect.custom_attributes && Object.keys(prospect.custom_attributes).length > 0 && (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Custom Fields</h3>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                {Object.entries(prospect.custom_attributes).map(([key, val]) => (
                  <div key={key}>
                    <dt className="text-xs capitalize text-slate-400">{key.replace(/_/g, ' ')}</dt>
                    <dd className="truncate text-slate-700">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Activity Timeline</h3>
            {prospect.activities?.length ? (
              <ul className="space-y-3">
                {prospect.activities.map((activity) => {
                  const Icon = TYPE_ICON[activity.type] ?? FileText;
                  return (
                    <li key={activity.id} className="flex gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100">
                        <Icon strokeWidth={1.5} className="size-3.5 text-slate-500" />
                      </span>
                      <div>
                        <p className="text-sm text-slate-700">{activity.description}</p>
                        <p className="text-xs text-slate-400">
                          {new Date(activity.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No activity recorded yet.</p>
            )}
          </section>
        </div>
      )}
    </Drawer>
  );
}
