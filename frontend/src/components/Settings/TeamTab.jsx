import { useCallback, useEffect, useState } from 'react';
import { Check, Plus, ShieldCheck, UserX, UserCheck, X } from 'lucide-react';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Badge from '../UI/Badge';
import { userManagementService } from '../../services/settingsService';
import { useAuth } from '../../contexts/AuthContext';

// The Owner role is fixed and provisioned outside the app — it can never be
// assigned through this screen, not even by an existing Owner.
const ASSIGNABLE_ROLES = ['admin', 'manager', 'commercial', 'viewer'];

const ROLE_COLORS = {
  owner: 'red',
  admin: 'blue',
  manager: 'amber',
  commercial: 'green',
  viewer: 'slate',
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TeamTab() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'commercial' });
  const [creating, setCreating] = useState(false);

  const fetchAll = useCallback(() => {
    userManagementService.list().then(setUsers);
    userManagementService.pending().then(setPending);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await userManagementService.create(form);
      setForm({ name: '', email: '', password: '', role: 'commercial' });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not create user.');
    } finally {
      setCreating(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await userManagementService.approve(id);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not approve registration.');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Reject and delete this registration?')) return;
    try {
      await userManagementService.remove(id);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not reject registration.');
    }
  };

  const handleRoleChange = async (targetUser, role) => {
    try {
      await userManagementService.update(targetUser.id, { role });
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not change role.');
    }
  };

  const handleToggleActive = async (targetUser) => {
    try {
      if (targetUser.is_active) {
        await userManagementService.remove(targetUser.id);
      } else {
        await userManagementService.reactivate(targetUser.id);
      }
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not update user status.');
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {pending.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50">
          <p className="border-b border-amber-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-amber-800">
            Pending approval ({pending.length})
          </p>
          <div className="divide-y divide-amber-100">
            {pending.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {u.email} &middot; requested {formatDate(u.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    onClick={() => handleApprove(u.id)}
                    title="Approve"
                    className="flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    <Check strokeWidth={1.5} className="size-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(u.id)}
                    title="Reject"
                    className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600"
                  >
                    <X strokeWidth={1.5} className="size-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-5">
        <Input
          label="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          containerClassName="col-span-2 sm:col-span-1"
          required
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          containerClassName="col-span-2 sm:col-span-1"
          required
        />
        <Input
          label="Temporary password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          containerClassName="col-span-2 sm:col-span-1"
          required
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Role</label>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-600/30"
          >
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full" loading={creating}>
            <Plus strokeWidth={1.5} className="size-3.5" />
            Add
          </Button>
        </div>
      </form>

      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                {u.two_factor_enabled && <ShieldCheck strokeWidth={1.5} className="size-3.5 shrink-0 text-emerald-600" />}
                {!u.is_active && <Badge color="red">Deactivated</Badge>}
              </div>
              <p className="truncate text-xs text-slate-500">
                {u.email} &middot; joined {formatDate(u.created_at)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {u.id === currentUser.id || u.role === 'owner' ? (
                <Badge color={ROLE_COLORS[u.role]}>{u.role}</Badge>
              ) : (
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u, e.target.value)}
                  className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-600/30"
                >
                  {ASSIGNABLE_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}

              {u.id !== currentUser.id && u.role !== 'owner' && (
                <button
                  onClick={() => handleToggleActive(u)}
                  title={u.is_active ? 'Deactivate' : 'Reactivate'}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {u.is_active ? (
                    <UserX strokeWidth={1.5} className="size-4" />
                  ) : (
                    <UserCheck strokeWidth={1.5} className="size-4" />
                  )}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
