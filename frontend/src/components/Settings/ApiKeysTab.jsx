import { useCallback, useEffect, useState } from 'react';
import { Copy, KeyRound, Plus, Trash2 } from 'lucide-react';
import Button from '../UI/Button';
import Input from '../UI/Input';
import { apiKeyService } from '../../services/settingsService';

function formatDate(dateStr) {
  if (!dateStr) return 'Never used';
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ApiKeysTab() {
  const [keys, setKeys] = useState([]);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState(null); // plaintext token, shown once
  const [error, setError] = useState('');

  const fetchKeys = useCallback(() => {
    apiKeyService.list().then(setKeys);
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const data = await apiKeyService.create(name);
      setNewKey(data.plain_text_token);
      setName('');
      fetchKeys();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Could not create API key.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Revoke this API key? Anything using it will stop working immediately.')) return;
    await apiKeyService.revoke(id);
    fetchKeys();
  };

  return (
    <div className="max-w-2xl space-y-5">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {newKey && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-900">Copy your new API key now — it won&apos;t be shown again.</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-md bg-white px-2.5 py-1.5 text-xs text-slate-700">{newKey}</code>
            <button
              onClick={() => navigator.clipboard.writeText(newKey)}
              className="rounded-md p-1.5 text-amber-700 hover:bg-amber-100"
            >
              <Copy strokeWidth={1.5} className="size-4" />
            </button>
          </div>
          <button onClick={() => setNewKey(null)} className="mt-2 text-xs font-medium text-amber-700 hover:underline">
            Done
          </button>
        </div>
      )}

      <form onSubmit={handleCreate} className="flex items-end gap-2 rounded-lg border border-slate-200 bg-white p-4">
        <Input
          label="New API key name"
          placeholder="e.g. Zapier integration"
          value={name}
          onChange={(e) => setName(e.target.value)}
          containerClassName="flex-1"
          required
        />
        <Button type="submit" loading={creating}>
          <Plus strokeWidth={1.5} className="size-3.5" />
          Create
        </Button>
      </form>

      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
        {keys.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-400">No API keys yet.</p>}
        {keys.map((key) => (
          <div key={key.id} className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <KeyRound strokeWidth={1.5} className="size-4 text-slate-400" />
              <div>
                <p className="text-sm font-medium text-slate-900">{key.name}</p>
                <p className="text-xs text-slate-500">
                  Created {formatDate(key.created_at)} &middot; Last used {formatDate(key.last_used_at)}
                </p>
              </div>
            </div>
            <button
              onClick={() => handleRevoke(key.id)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 strokeWidth={1.5} className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
