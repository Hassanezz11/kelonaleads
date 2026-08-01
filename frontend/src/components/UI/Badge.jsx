import { cn } from '../../lib/cn';

const COLORS = {
  slate: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200',
  blue: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  red: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
};

export default function Badge({ className, color = 'slate', dot = false, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        COLORS[color] ?? COLORS.slate,
        className
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dotColor(color))} />}
      {children}
    </span>
  );
}

function dotColor(color) {
  return {
    slate: 'bg-slate-500',
    blue: 'bg-brand-600',
    amber: 'bg-amber-500',
    green: 'bg-emerald-500',
    red: 'bg-red-500',
  }[color] ?? 'bg-slate-500';
}
