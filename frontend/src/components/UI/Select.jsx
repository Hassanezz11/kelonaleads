import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

const Select = forwardRef(function Select({ className, label, containerClassName, children, ...props }, ref) {
  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            'h-9 w-full appearance-none rounded-md border border-slate-200 bg-white text-sm text-slate-900',
            'pl-3 pr-8 transition-shadow duration-150',
            'focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          strokeWidth={1.5}
          className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
});

export default Select;
