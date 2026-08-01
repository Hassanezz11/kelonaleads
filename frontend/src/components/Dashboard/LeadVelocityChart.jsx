import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const BRAND_BLUE = '#0066cc';

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function VelocityTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs text-slate-500">{formatDate(label)}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">
        {payload[0].value} {payload[0].value === 1 ? 'lead' : 'leads'}
      </p>
    </div>
  );
}

export default function LeadVelocityChart({ data = [] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Lead Velocity</h3>
        <p className="text-xs text-slate-500">Daily lead acquisition &middot; last 30 days</p>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="velocityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={BRAND_BLUE} stopOpacity={0.12} />
              <stop offset="100%" stopColor={BRAND_BLUE} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="0" />
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={{ stroke: '#cbd5e1' }}
            tickLine={false}
            interval="preserveStartEnd"
            minTickGap={32}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip content={<VelocityTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="count"
            stroke={BRAND_BLUE}
            strokeWidth={2}
            fill="url(#velocityFill)"
            dot={false}
            activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2, fill: BRAND_BLUE }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
