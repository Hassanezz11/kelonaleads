import { useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import Modal from '../UI/Modal';
import Input from '../UI/Input';
import Button from '../UI/Button';
import { prospectService } from '../../services/prospectService';

export default function ScrapeProspectsModal({ open, onClose, onImported }) {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleClose = () => {
    setQuery('');
    setLocation('');
    setError(null);
    setResult(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await prospectService.scrape({ query, location: location || undefined });
      setResult(data);
      onImported?.();
    } catch (err) {
      setError(err.response?.data?.message ?? 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Find Prospects"
      description="Search Google Maps (via SerpApi) for businesses matching your ideal customer profile"
      size="lg"
      footer={
        result ? (
          <Button onClick={handleClose}>Done</Button>
        ) : (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={loading}>
              <Search strokeWidth={1.5} className="size-3.5" />
              Search
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <CheckCircle2 strokeWidth={1.5} className="size-10 text-emerald-600" />
          <p className="text-sm font-medium text-slate-900">
            {result.prospects_created} new prospect{result.prospects_created === 1 ? '' : 's'} found
          </p>
          <p className="text-xs text-slate-500">
            {result.companies_created} new compan{result.companies_created === 1 ? 'y' : 'ies'} &middot;{' '}
            {result.skipped_duplicates} duplicate{result.skipped_duplicates === 1 ? '' : 's'} skipped
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <Input
            label="What are you looking for?"
            placeholder="e.g. maintenance industrielle"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
          />
          <Input
            label="Location (optional)"
            placeholder="e.g. Casablanca, Morocco"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <p className="text-xs text-slate-400">
            Results come from Google Maps (via SerpApi) — business name, address, phone, and
            website only. No named contact or email is available from this source, so each result
            becomes a company-level lead you can research and enrich further.
          </p>
        </form>
      )}
    </Modal>
  );
}
