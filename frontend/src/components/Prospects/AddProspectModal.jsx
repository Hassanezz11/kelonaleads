import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import Badge from '../UI/Badge';
import TagInput from './TagInput';
import { prospectService } from '../../services/prospectService';
import { SOURCES, STAGES, sourceLabel, stageLabel } from '../../lib/prospectMeta';

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  job_title: '',
  company_name: '',
  company_website: '',
  linkedin_url: '',
  source: 'manual',
  stage: 'lead',
  score: 50,
  gdpr_consent: false,
  tags: [],
};

export default function AddProspectModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [duplicates, setDuplicates] = useState(null);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleClose = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setDuplicates(null);
    onClose();
  };

  const submit = async (force = false) => {
    setLoading(true);
    setErrors({});

    try {
      await prospectService.create({ ...form, force });
      onCreated?.();
      handleClose();
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicates(err.response.data.duplicates ?? []);
      } else {
        setErrors(err.response?.data?.errors ?? {});
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit(false);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add Prospect"
      description="Manually create a new prospect record"
      size="xl"
      footer={
        duplicates ? (
          <>
            <Button variant="secondary" onClick={() => setDuplicates(null)}>
              Go back
            </Button>
            <Button onClick={() => submit(true)} loading={loading}>
              Create anyway
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={loading}>
              Create Prospect
            </Button>
          </>
        )
      }
    >
      {duplicates ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md bg-amber-50 px-3 py-3 text-sm text-amber-800">
            <AlertTriangle strokeWidth={1.5} className="mt-0.5 size-4 shrink-0" />
            <p>
              {duplicates.length} existing prospect{duplicates.length === 1 ? '' : 's'} look similar to this
              contact. Review below, or create anyway if this is genuinely a different person.
            </p>
          </div>
          <ul className="space-y-2">
            {duplicates.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{d.full_name}</p>
                  <p className="text-xs text-slate-500">{d.email ?? d.company_name ?? '—'}</p>
                </div>
                <Badge color="amber">Possible match</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            value={form.first_name}
            onChange={(e) => update({ first_name: e.target.value })}
            error={errors.first_name?.[0]}
            required
          />
          <Input
            label="Last name"
            value={form.last_name}
            onChange={(e) => update({ last_name: e.target.value })}
            error={errors.last_name?.[0]}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => update({ email: e.target.value })}
            error={errors.email?.[0]}
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
            error={errors.phone?.[0]}
          />
          <Input
            label="Job title"
            value={form.job_title}
            onChange={(e) => update({ job_title: e.target.value })}
          />
          <Input
            label="Company name"
            value={form.company_name}
            onChange={(e) => update({ company_name: e.target.value })}
          />
          <Input
            label="Company website"
            value={form.company_website}
            onChange={(e) => update({ company_website: e.target.value })}
          />
          <Input
            label="LinkedIn URL"
            value={form.linkedin_url}
            onChange={(e) => update({ linkedin_url: e.target.value })}
          />

          <Select label="Source" value={form.source} onChange={(e) => update({ source: e.target.value })}>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {sourceLabel(s)}
              </option>
            ))}
          </Select>

          <Select label="Stage" value={form.stage} onChange={(e) => update({ stage: e.target.value })}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {stageLabel(s)}
              </option>
            ))}
          </Select>

          <Input
            label="Score (0-100)"
            type="number"
            min={0}
            max={100}
            value={form.score}
            onChange={(e) => update({ score: e.target.value })}
          />

          <div className="col-span-1 sm:col-span-2">
            <TagInput value={form.tags} onChange={(tags) => update({ tags })} />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.gdpr_consent}
              onChange={(e) => update({ gdpr_consent: e.target.checked })}
              className="size-3.5 rounded border-slate-300 text-brand-700 focus:ring-2 focus:ring-brand-600/30"
            />
            GDPR consent obtained <span className="text-slate-400">(required)</span>
          </label>
        </form>
      )}
    </Modal>
  );
}
