import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import Badge from '../UI/Badge';
import { companyService } from '../../services/companyService';
import { COMPANY_SIZES } from '../../lib/companyMeta';

const EMPTY_FORM = {
  name: '',
  website: '',
  sector: '',
  size: '',
  city: '',
  country: '',
  linkedin_url: '',
};

export default function AddCompanyModal({ open, onClose, onCreated }) {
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
      await companyService.create({ ...form, force });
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

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add Company"
      description="Create a new company account"
      size="lg"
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
            <Button onClick={() => submit(false)} loading={loading}>
              Create Company
            </Button>
          </>
        )
      }
    >
      {duplicates ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-md bg-amber-50 px-3 py-3 text-sm text-amber-800">
            <AlertTriangle strokeWidth={1.5} className="mt-0.5 size-4 shrink-0" />
            <p>{duplicates.length} existing compan{duplicates.length === 1 ? 'y looks' : 'ies look'} similar.</p>
          </div>
          <ul className="space-y-2">
            {duplicates.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.website ?? '—'}</p>
                </div>
                <Badge color="amber">Possible match</Badge>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); submit(false); }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Company name"
            containerClassName="col-span-1 sm:col-span-2"
            value={form.name}
            onChange={(e) => update({ name: e.target.value })}
            error={errors.name?.[0]}
            required
          />
          <Input
            label="Website"
            containerClassName="col-span-1 sm:col-span-2"
            value={form.website}
            onChange={(e) => update({ website: e.target.value })}
          />
          <Input label="Sector" value={form.sector} onChange={(e) => update({ sector: e.target.value })} />
          <Select label="Size" value={form.size} onChange={(e) => update({ size: e.target.value })}>
            <option value="">—</option>
            {COMPANY_SIZES.map((s) => (
              <option key={s} value={s}>
                {s} employees
              </option>
            ))}
          </Select>
          <Input label="City" value={form.city} onChange={(e) => update({ city: e.target.value })} />
          <Input label="Country" value={form.country} onChange={(e) => update({ country: e.target.value })} />
          <Input
            label="LinkedIn URL"
            containerClassName="col-span-1 sm:col-span-2"
            value={form.linkedin_url}
            onChange={(e) => update({ linkedin_url: e.target.value })}
          />
        </form>
      )}
    </Modal>
  );
}
