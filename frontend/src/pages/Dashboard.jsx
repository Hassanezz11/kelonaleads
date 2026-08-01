import { useEffect, useState } from 'react';
import { Gauge, Target, TrendingUp, Users } from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import MetricCard from '../components/UI/MetricCard';
import LeadVelocityChart from '../components/Dashboard/LeadVelocityChart';
import SourceChart from '../components/Dashboard/SourceChart';
import RecentActivity from '../components/Dashboard/RecentActivity';
import { dashboardService } from '../services/dashboardService';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    dashboardService
      .getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load dashboard data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell title="Dashboard" description="Executive overview of your prospecting pipeline">
      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading dashboard&hellip;</div>
      ) : error ? (
        <div className="flex h-64 items-center justify-center text-sm text-red-600">{error}</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Leads Captured"
              value={stats.metrics.total_leads.value}
              change={stats.metrics.total_leads.change_percent}
              icon={Users}
            />
            <MetricCard
              label="Qualified Prospects"
              value={stats.metrics.qualified_prospects.value}
              icon={Target}
            />
            <MetricCard
              label="Avg. Lead Score"
              value={stats.metrics.avg_score.value}
              suffix="/ 100"
              icon={Gauge}
            />
            <MetricCard
              label="Conversion Rate"
              value={`${stats.metrics.conversion_rate.value}%`}
              change={stats.metrics.conversion_rate.change_percent}
              icon={TrendingUp}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <LeadVelocityChart data={stats.lead_velocity} />
            </div>
            <SourceChart data={stats.source_breakdown} />
          </div>

          <RecentActivity activities={stats.recent_activity} />
        </div>
      )}
    </AppShell>
  );
}
