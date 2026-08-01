import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download } from 'lucide-react';
import Button from './Button';

export default function ExportMenu({ onExport, label = 'Export', size = 'sm', variant = 'secondary' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  const choose = (format) => {
    setOpen(false);
    onExport(format);
  };

  return (
    <div className="relative" ref={ref}>
      <Button variant={variant} size={size} onClick={() => setOpen((v) => !v)}>
        <Download strokeWidth={1.5} className="size-3.5" />
        {label}
        <ChevronDown strokeWidth={1.5} className="size-3.5" />
      </Button>

      {open && (
        <div className="absolute right-0 z-20 mt-1 w-36 rounded-md border border-slate-200 bg-white py-1 shadow-lg">
          <button
            onClick={() => choose('csv')}
            className="block w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            Export as CSV
          </button>
          <button
            onClick={() => choose('xlsx')}
            className="block w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            Export as Excel
          </button>
        </div>
      )}
    </div>
  );
}
