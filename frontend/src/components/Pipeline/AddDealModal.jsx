import { useEffect, useState } from 'react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import { dealService } from '../../services/dealService';
import { prospectService } from '../../services/prospectService';
import { companyService } from '../../services/companyService';

const EMPTY_FORM = {
  title: '',
  prospect_id: '',
  company_id: '',
  amount: '',
  currency: 'MAD',
  expected_close_date: '',
};

export default function AddDealModal({ open, onClose, onCreated, pipelineId, defaultStageId }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [prospects, setProspects] = useState([]);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    if (!open) return;
    prospectService.list({ per_page: 100 }).then((res) => setProspects(res.data));
    companyService.list({ per_page: 100 }).then((res) => setCompanies(res.data));
  }, [open]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleClose = () => {
    setForm(EMPTY_FORM);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await dealService.create({
        ...form,
        pipeline_id: pipelineId,
        stage_id: defaultStageId,
        prospect_id: form.prospect_id || null,
        company_id: form.company_id || null,
        amount: form.amount || 0,
        expected_close_date: form.expected_close_date || null,
      });
      onCreated?.();
      handleClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add Deal"
      description="Create a new deal in this pipeline"
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Create Deal
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Deal title" value={form.title} onChange={(e) => update({ title: e.target.value })} required />

        <Select label="Prospect" value={form.prospect_id} onChange={(e) => update({ prospect_id: e.target.value })}>
          <option value="">—</option>
          {prospects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name}
            </option>
          ))}
        </Select>

        <Select label="Company" value={form.company_id} onChange={(e) => update({ company_id: e.target.value })}>
          <option value="">—</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Amount"
            type="number"
            min={0}
            value={form.amount}
            onChange={(e) => update({ amount: e.target.value })}
          />
          <Input
            label="Expected close date"
            type="date"
            value={form.expected_close_date}
            onChange={(e) => update({ expected_close_date: e.target.value })}
          />
        </div>
      </form>
    </Modal>
  );
}
