import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.last_page <= 1) return null;

  const { current_page: current, last_page: last, from, to, total } = meta;

  return (
    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
      <p className="text-xs text-slate-500">
        Showing <span className="font-medium text-slate-700">{from ?? 0}</span>–
        <span className="font-medium text-slate-700">{to ?? 0}</span> of{' '}
        <span className="font-medium text-slate-700">{total ?? 0}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <Button variant="secondary" size="sm" disabled={current <= 1} onClick={() => onPageChange(current - 1)}>
          <ChevronLeft strokeWidth={1.5} className="size-3.5" />
          Prev
        </Button>
        <span className="px-2 text-xs text-slate-500">
          Page {current} of {last}
        </span>
        <Button variant="secondary" size="sm" disabled={current >= last} onClick={() => onPageChange(current + 1)}>
          Next
          <ChevronRight strokeWidth={1.5} className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
