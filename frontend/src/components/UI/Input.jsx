import { forwardRef } from 'react';
import { cn } from '../../lib/cn';

const Input = forwardRef(function Input(
  { className, label, icon: Icon, error, containerClassName, ...props },
  ref
) {
  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label && (
        <label className="text-xs font-medium text-slate-600">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            strokeWidth={1.5}
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />
        )}
        <input
          ref={ref}
          className={cn(
            'h-9 w-full rounded-md border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400',
            'px-3 transition-shadow duration-150',
            'focus:outline-none focus:ring-2 focus:ring-brand-600/30 focus:border-brand-600',
            Icon && 'pl-8',
            error && 'border-red-300 focus:ring-red-500/30 focus:border-red-500',
            className
          )}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
});

export default Input;
