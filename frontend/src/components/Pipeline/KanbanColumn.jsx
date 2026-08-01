import { useState } from 'react';
import DealCard from './DealCard';
import Badge from '../UI/Badge';
import { cn } from '../../lib/cn';
import { formatCurrency } from '../../lib/currency';

export default function KanbanColumn({ stage, deals, onDragStart, onDrop, onCardClick, readOnly = false }) {
  const [isOver, setIsOver] = useState(false);
  const total = deals.reduce((sum, d) => sum + Number(d.amount), 0);

  return (
    <div
      onDragOver={readOnly ? undefined : (e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={readOnly ? undefined : () => setIsOver(false)}
      onDrop={readOnly ? undefined : (e) => {
        setIsOver(false);
        onDrop(e, stage);
      }}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-lg border border-slate-200 bg-slate-50 transition-colors',
        isOver && 'border-brand-400 bg-brand-50'
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full" style={{ backgroundColor: dotColor(stage.color) }} />
          <span className="text-sm font-semibold text-slate-900">{stage.name}</span>
          <Badge color="slate">{deals.length}</Badge>
        </div>
        <span className="text-xs text-slate-500">{stage.win_probability}%</span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-2" style={{ minHeight: 120 }}>
        {deals.map((deal) => (
          <DealCard
            key={deal.id}
            deal={deal}
            onDragStart={onDragStart}
            onClick={() => onCardClick(deal)}
            draggable={!readOnly}
          />
        ))}
        {deals.length === 0 && <p className="px-2 py-4 text-center text-xs text-slate-400">No deals</p>}
      </div>

      <div className="border-t border-slate-200 px-3 py-2 text-xs text-slate-500">{formatCurrency(total)}</div>
    </div>
  );
}

function dotColor(color) {
  return {
    slate: '#64748b',
    blue: '#2563eb',
    amber: '#d97706',
    green: '#059669',
    red: '#dc2626',
  }[color] ?? '#64748b';
}
