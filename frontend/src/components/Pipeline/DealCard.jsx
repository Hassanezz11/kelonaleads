import { AlertCircle } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatCurrency } from '../../lib/currency';

export default function DealCard({ deal, onClick, onDragStart, draggable = true }) {
  return (
    <div
      draggable={draggable}
      onDragStart={draggable ? (e) => onDragStart(e, deal) : undefined}
      onClick={onClick}
      className={cn(
        'rounded-md border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md',
        draggable && 'cursor-grab active:cursor-grabbing',
        deal.is_stale && 'border-amber-300 bg-amber-50/40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-900">{deal.title}</p>
        {deal.is_stale && (
          <span title="No activity in 14+ days">
            <AlertCircle strokeWidth={1.5} className="size-4 shrink-0 text-amber-500" />
          </span>
        )}
      </div>
      {(deal.company || deal.prospect) && (
        <p className="mt-1 truncate text-xs text-slate-500">
          {deal.company?.name ?? deal.prospect?.full_name}
        </p>
      )}
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-brand-700">{formatCurrency(deal.amount, deal.currency)}</span>
        {deal.expected_close_date && (
          <span className="text-[11px] text-slate-400">
            {new Date(deal.expected_close_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>
    </div>
  );
}
