import { useEffect, useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import Drawer from '../UI/Drawer';
import Badge from '../UI/Badge';
import { dealService } from '../../services/dealService';
import { formatCurrency } from '../../lib/currency';

export default function DealDrawer({ dealId, open, onClose, onUpdated }) {
  const [deal, setDeal] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !dealId) return;

    setLoading(true);
    dealService
      .get(dealId)
      .then(setDeal)
      .finally(() => setLoading(false));
  }, [open, dealId]);

  const handleDelete = async () => {
    if (!window.confirm(`Delete deal "${deal.title}"?`)) return;
    await dealService.remove(deal.id);
    onUpdated?.();
    onClose();
  };

  return (
    <Drawer open={open} onClose={onClose} title={deal?.title ?? 'Deal'} subtitle={deal?.company?.name ?? deal?.prospect?.full_name}>
      {loading || !deal ? (
        <div className="flex h-40 items-center justify-center text-sm text-slate-400">Loading&hellip;</div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={deal.stage?.color ?? 'slate'} dot>
              {deal.stage?.name}
            </Badge>
            <Badge color="slate">{formatCurrency(deal.amount, deal.currency)}</Badge>
            {deal.is_stale && <Badge color="amber">Stale &middot; 14d+ no activity</Badge>}
          </div>

          <section className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-400">Expected close</p>
              <p className="text-slate-700">
                {deal.expected_close_date ? new Date(deal.expected_close_date).toLocaleDateString() : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Status</p>
              <p className="capitalize text-slate-700">{deal.status}</p>
            </div>
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Stage History</h3>
            {deal.stage_history?.length ? (
              <ul className="space-y-3">
                {deal.stage_history.map((h) => (
                  <li key={h.id} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100">
                      <ArrowRightLeft strokeWidth={1.5} className="size-3.5 text-slate-500" />
                    </span>
                    <div>
                      <p className="text-sm text-slate-700">
                        {h.from_stage ? `${h.from_stage} → ${h.to_stage}` : `Created in ${h.to_stage}`}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatCurrency(h.amount, deal.currency)} &middot;{' '}
                        {new Date(h.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No history yet.</p>
            )}
          </section>

          <button onClick={handleDelete} className="text-xs font-medium text-red-600 hover:underline">
            Delete deal
          </button>
        </div>
      )}
    </Drawer>
  );
}
