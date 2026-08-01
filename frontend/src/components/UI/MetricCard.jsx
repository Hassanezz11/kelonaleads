import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/cn';

export default function MetricCard({ label, value, change, changeLabel = 'vs last week', icon: Icon, suffix }) {
  const hasChange = typeof change === 'number' && !Number.isNaN(change);
  const isPositive = hasChange && change > 0;
  const isNeutral = hasChange && change === 0;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</span>
        {Icon && (
          <span className="flex size-8 items-center justify-center rounded-md bg-brand-50">
            <Icon strokeWidth={1.5} className="size-4 text-brand-700" />
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-semibold text-slate-900">{value}</span>
        {suffix && <span className="text-sm font-medium text-slate-500">{suffix}</span>}
      </div>

      {hasChange && (
        <div className="mt-2 flex items-center gap-1 text-xs font-medium">
          <span
            className={cn(
              'inline-flex items-center gap-0.5',
              isNeutral ? 'text-slate-500' : isPositive ? 'text-emerald-600' : 'text-red-600'
            )}
          >
            {!isNeutral && (isPositive ? (
              <ArrowUpRight strokeWidth={1.5} className="size-3.5" />
            ) : (
              <ArrowDownRight strokeWidth={1.5} className="size-3.5" />
            ))}
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-slate-400">{changeLabel}</span>
        </div>
      )}
    </div>
  );
}
