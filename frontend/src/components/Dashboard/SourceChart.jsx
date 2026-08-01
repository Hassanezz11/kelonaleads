import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { sourceLabel } from '../../lib/prospectMeta';

// Fixed categorical order — validated for CVD-safe adjacency (see dataviz skill).
const CATEGORY_COLORS = ['#2a78d6', '#1baf7a', '#eda100', '#008300', '#4a3aa7', '#e34948'];

function SourceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs text-slate-500">{sourceLabel(item.name)}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value} leads</p>
    </div>
  );
}

export default function SourceChart({ data = [] }) {
  const total = data.reduce((sum, row) => sum + row.count, 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Lead Source Breakdown</h3>
        <p className="text-xs text-slate-500">Where prospects were found</p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative shrink-0">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="source"
                innerRadius={52}
                outerRadius={72}
                strokeWidth={2}
                stroke="#ffffff"
              >
                {data.map((entry, index) => (
                  <Cell key={entry.source} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<SourceTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-semibold text-slate-900">{total}</span>
            <span className="text-[10px] uppercase tracking-wide text-slate-400">Total</span>
          </div>
        </div>

        <ul className="flex-1 space-y-2">
          {data.map((row, index) => (
            <li key={row.source} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 text-slate-600">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }}
                />
                {sourceLabel(row.source)}
              </span>
              <span className="font-medium text-slate-900">
                {row.count}
                <span className="ml-1 text-xs font-normal text-slate-400">
                  ({total > 0 ? Math.round((row.count / total) * 100) : 0}%)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
