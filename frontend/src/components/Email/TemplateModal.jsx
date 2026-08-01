import { useEffect, useState } from 'react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import { emailService } from '../../services/emailService';
import { EMAIL_TONES } from '../../lib/emailMeta';

const PLACEHOLDERS = ['first_name', 'last_name', 'company', 'job_title'];

const EMPTY_FORM = { name: '', subject: '', body_html: '', tone: 'professional' };

export default function TemplateModal({ open, onClose, onSaved, template }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(
        template
          ? { name: template.name, subject: template.subject, body_html: template.body_html, tone: template.tone ?? 'professional' }
          : EMPTY_FORM
      );
    }
  }, [open, template]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const insertPlaceholder = (key) => update({ body_html: `${form.body_html} {{${key}}}` });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (template) {
        await emailService.updateTemplate(template.id, form);
      } else {
        await emailService.createTemplate(form);
      }
      onSaved?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={template ? 'Edit Template' : 'New Template'}
      description="HTML templates support {{placeholders}} for personalization"
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Save Template
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Name" value={form.name} onChange={(e) => update({ name: e.target.value })} required />
          <Select label="Tone" value={form.tone} onChange={(e) => update({ tone: e.target.value })}>
            {EMAIL_TONES.map((t) => (
              <option key={t} value={t}>
                {t[0].toUpperCase() + t.slice(1)}
              </option>
            ))}
          </Select>
        </div>

        <Input label="Subject" value={form.subject} onChange={(e) => update({ subject: e.target.value })} required />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-slate-600">Body (HTML)</label>
            <div className="flex flex-wrap gap-1">
              {PLACEHOLDERS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => insertPlaceholder(p)}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
                >
                  {`{{${p}}}`}
                </button>
              ))}
            </div>
          </div>
          <textarea
            value={form.body_html}
            onChange={(e) => update({ body_html: e.target.value })}
            rows={10}
            className="w-full rounded-md border border-slate-200 bg-white p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600"
            required
          />
        </div>
      </form>
    </Modal>
  );
}
