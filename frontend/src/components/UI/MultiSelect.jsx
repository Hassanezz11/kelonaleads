import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export default function MultiSelect({ label, options, value = [], onChange, placeholder = 'All' }) {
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

  const toggle = (val) => {
    onChange(value.includes(val) ? value.filter((v) => v !== val) : [...value, val]);
  };

  return (
    <div className="flex flex-col gap-1.5" ref={ref}>
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={cn(
            'flex h-9 w-full min-w-[9rem] items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm',
            'focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600'
          )}
        >
          <span className={cn('truncate', value.length === 0 && 'text-slate-400')}>
            {value.length === 0 ? placeholder : `${value.length} selected`}
          </span>
          <ChevronDown strokeWidth={1.5} className="size-4 shrink-0 text-slate-400" />
        </button>

        {open && (
          <div className="absolute left-0 top-full z-20 mt-1 w-full min-w-[12rem] rounded-md border border-slate-200 bg-white py-1 shadow-lg">
            {options.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={value.includes(option.value)}
                  onChange={() => toggle(option.value)}
                  className="size-3.5 rounded border-slate-300 text-brand-700 focus:ring-2 focus:ring-brand-600/30"
                />
                {option.label}
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
