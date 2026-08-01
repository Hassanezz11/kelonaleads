import { cn } from '../../lib/cn';

function Table({ className, children }) {
  return (
    <div className="overflow-x-auto">
      <table className={cn('w-full border-collapse text-left text-sm', className)}>{children}</table>
    </div>
  );
}

function Head({ children }) {
  return (
    <thead className="sticky top-0 z-10 bg-slate-50">
      <tr className="border-b border-slate-200">{children}</tr>
    </thead>
  );
}

function Th({ className, children, ...props }) {
  return (
    <th
      className={cn(
        'whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500',
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

function Body({ children }) {
  return <tbody className="divide-y divide-slate-100">{children}</tbody>;
}

function Row({ className, children, ...props }) {
  return (
    <tr className={cn('transition-colors hover:bg-slate-50', className)} {...props}>
      {children}
    </tr>
  );
}

function Td({ className, children, ...props }) {
  return (
    <td className={cn('px-4 py-2.5 text-sm text-slate-700', className)} {...props}>
      {children}
    </td>
  );
}

function Checkbox({ className, ...props }) {
  return (
    <input
      type="checkbox"
      className={cn(
        'size-3.5 rounded border-slate-300 text-brand-700 focus:ring-2 focus:ring-brand-600/30',
        className
      )}
      {...props}
    />
  );
}

Table.Head = Head;
Table.Th = Th;
Table.Body = Body;
Table.Row = Row;
Table.Td = Td;
Table.Checkbox = Checkbox;

export default Table;
