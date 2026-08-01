import { useEffect, useState } from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Table from '../UI/Table';
import { emailService } from '../../services/emailService';
import { prospectService } from '../../services/prospectService';

export default function EnrollModal({ open, onClose, onEnrolled, sequenceId }) {
  const [prospects, setProspects] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setResult(null);
    prospectService.list({ per_page: 100, sort_by: 'created_at', sort_dir: 'desc' }).then((res) => setProspects(res.data));
  }, [open]);

  const toggle = (id) => setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

  const handleEnroll = async () => {
    setLoading(true);
    try {
      const data = await emailService.enroll(sequenceId, selected);
      onEnrolled?.();
      if (data.skipped_no_consent?.length) {
        setResult(data);
      } else {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enroll Prospects"
      description="Select prospects to enroll in this sequence"
      size="xl"
      footer={
        result ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleEnroll} loading={loading} disabled={selected.length === 0}>
              Enroll {selected.length || ''}
            </Button>
          </>
        )
      }
    >
      {result && (
        <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Skipped (no GDPR consent): {result.skipped_no_consent.join(', ')}
        </p>
      )}
      <div className="max-h-96 overflow-y-auto">
        <Table>
          <Table.Head>
            <Table.Th className="w-10" />
            <Table.Th>Name</Table.Th>
            <Table.Th>Company</Table.Th>
            <Table.Th>Email</Table.Th>
          </Table.Head>
          <Table.Body>
            {prospects.map((p) => (
              <Table.Row key={p.id} className="cursor-pointer" onClick={() => toggle(p.id)}>
                <Table.Td onClick={(e) => e.stopPropagation()}>
                  <Table.Checkbox checked={selected.includes(p.id)} onChange={() => toggle(p.id)} />
                </Table.Td>
                <Table.Td>{p.full_name}</Table.Td>
                <Table.Td>{p.company_name ?? '—'}</Table.Td>
                <Table.Td className="text-xs text-slate-500">{p.email ?? '—'}</Table.Td>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    </Modal>
  );
}
