import { formatCurrency } from '../../lib/currency';

export default function ForecastBar({ forecast }) {
  if (!forecast) return null;

  const items = [
    { label: 'Expected Revenue', value: forecast.expected, accent: 'text-brand-700' },
    { label: 'Best Case', value: forecast.best_case, accent: 'text-emerald-600' },
    { label: 'Worst Case', value: forecast.worst_case, accent: 'text-slate-700' },
    { label: 'Open Deals', value: forecast.open_count, accent: 'text-slate-700', raw: true },
    { label: 'Stale (14d+)', value: forecast.stale_count, accent: 'text-amber-600', raw: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
          <p className={`mt-1 text-xl font-semibold ${item.accent}`}>
            {item.raw ? item.value : formatCurrency(item.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
