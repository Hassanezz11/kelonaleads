import { useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import Badge from '../UI/Badge';
import Button from '../UI/Button';
import Select from '../UI/Select';
import Input from '../UI/Input';
import { emailService } from '../../services/emailService';
import { EMAIL_TONES } from '../../lib/emailMeta';

export default function SequenceCard({ sequence, templates, onChanged, onEnroll }) {
  const [addingStep, setAddingStep] = useState(false);
  const [stepForm, setStepForm] = useState({ delay_days: 3, mode: 'template', template_id: '', tone: 'professional' });
  const [loading, setLoading] = useState(false);

  const toggleActive = async () => {
    await emailService.updateSequence(sequence.id, { is_active: !sequence.is_active });
    onChanged?.();
  };

  const addStep = async () => {
    setLoading(true);
    try {
      await emailService.addStep(sequence.id, {
        delay_days: Number(stepForm.delay_days),
        template_id: stepForm.mode === 'template' ? stepForm.template_id || null : null,
        use_ai_generation: stepForm.mode === 'ai',
        tone: stepForm.mode === 'ai' ? stepForm.tone : null,
      });
      setAddingStep(false);
      setStepForm({ delay_days: 3, mode: 'template', template_id: '', tone: 'professional' });
      onChanged?.();
    } finally {
      setLoading(false);
    }
  };

  const removeStep = async (stepId) => {
    await emailService.removeStep(sequence.id, stepId);
    onChanged?.();
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{sequence.name}</h3>
          {sequence.stats && (
            <p className="mt-0.5 text-xs text-slate-500">
              {sequence.stats.enrolled} enrolled &middot; {sequence.stats.active} active &middot;{' '}
              {sequence.stats.replied} replied &middot; {sequence.stats.completed} completed
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge color={sequence.is_active ? 'green' : 'slate'}>{sequence.is_active ? 'Active' : 'Paused'}</Badge>
          <Button variant="ghost" size="sm" onClick={toggleActive}>
            {sequence.is_active ? 'Pause' : 'Resume'}
          </Button>
          <Button size="sm" onClick={() => onEnroll(sequence.id)}>
            <UserPlus strokeWidth={1.5} className="size-3.5" />
            Enroll
          </Button>
        </div>
      </div>

      <ol className="mt-4 space-y-2">
        {sequence.steps?.map((step, index) => (
          <li key={step.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                {index + 1}
              </span>
              <span className="text-slate-700">
                {index === 0 ? 'Immediately' : `Day +${step.delay_days}`} &middot;{' '}
                {step.use_ai_generation ? `AI draft (${step.tone})` : step.template_name ?? 'No content'}
              </span>
            </div>
            <button onClick={() => removeStep(step.id)} className="text-slate-400 hover:text-red-600">
              <Trash2 strokeWidth={1.5} className="size-3.5" />
            </button>
          </li>
        ))}
      </ol>

      {addingStep ? (
        <div className="mt-3 space-y-3 rounded-md border border-dashed border-slate-300 p-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Delay (days after previous step)"
              type="number"
              min={0}
              value={stepForm.delay_days}
              onChange={(e) => setStepForm((f) => ({ ...f, delay_days: e.target.value }))}
            />
            <Select
              label="Content source"
              value={stepForm.mode}
              onChange={(e) => setStepForm((f) => ({ ...f, mode: e.target.value }))}
            >
              <option value="template">Fixed template</option>
              <option value="ai">AI-generated per lead</option>
            </Select>
          </div>
          {stepForm.mode === 'template' ? (
            <Select
              label="Template"
              value={stepForm.template_id}
              onChange={(e) => setStepForm((f) => ({ ...f, template_id: e.target.value }))}
            >
              <option value="">Select a template&hellip;</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          ) : (
            <Select label="Tone" value={stepForm.tone} onChange={(e) => setStepForm((f) => ({ ...f, tone: e.target.value }))}>
              {EMAIL_TONES.map((t) => (
                <option key={t} value={t}>
                  {t[0].toUpperCase() + t.slice(1)}
                </option>
              ))}
            </Select>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAddingStep(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={addStep} loading={loading}>
              Add Step
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="ghost" size="sm" className="mt-3" onClick={() => setAddingStep(true)}>
          <Plus strokeWidth={1.5} className="size-3.5" />
          Add step
        </Button>
      )}
    </div>
  );
}
