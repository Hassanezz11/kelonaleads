import { ArrowRightLeft, FileText, Mail, Phone, Upload } from 'lucide-react';

const TYPE_ICON = {
  note: FileText,
  email: Mail,
  call: Phone,
  stage_change: ArrowRightLeft,
  import: Upload,
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.round(diffMs / 60000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export default function RecentActivity({ activities = [] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
        <p className="text-xs text-slate-500">Latest prospect updates</p>
      </div>

      {activities.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">No recent activity yet.</p>
      ) : (
        <ul className="space-y-4">
          {activities.map((activity) => {
            const Icon = TYPE_ICON[activity.type] ?? FileText;

            return (
              <li key={activity.id} className="flex gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <Icon strokeWidth={1.5} className="size-4 text-slate-500" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-slate-700">
                    <span className="font-medium text-slate-900">
                      {activity.prospect?.first_name} {activity.prospect?.last_name}
                    </span>{' '}
                    &mdash; {activity.description}
                  </p>
                  <p className="text-xs text-slate-400">{timeAgo(activity.created_at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
