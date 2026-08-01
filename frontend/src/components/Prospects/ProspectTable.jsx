import { ArrowDown, ArrowUp, ArrowUpDown, Eye, Mail, Phone, Trash2 } from 'lucide-react';
import Table from '../UI/Table';
import Badge from '../UI/Badge';
import { scoreColor, sourceLabel, stageColor, stageLabel } from '../../lib/prospectMeta';

const SORTABLE = [
  { key: 'first_name', label: 'Name' },
  { key: 'company_name', label: 'Company' },
  { key: 'score', label: 'Score' },
  { key: 'stage', label: 'Stage' },
  { key: 'created_at', label: 'Created' },
];

function initials(prospect) {
  return `${prospect.first_name?.[0] ?? ''}${prospect.last_name?.[0] ?? ''}`.toUpperCase();
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ProspectTable({
  prospects,
  selected,
  onToggleSelect,
  onToggleSelectAll,
  onRowClick,
  onDelete,
  sort,
  onSortChange,
  readOnly = false,
}) {
  const allSelected = prospects.length > 0 && prospects.every((p) => selected.includes(p.id));

  const handleSort = (key) => {
    if (sort.sort_by !== key) {
      onSortChange({ sort_by: key, sort_dir: 'desc' });
    } else {
      onSortChange({ sort_by: key, sort_dir: sort.sort_dir === 'asc' ? 'desc' : 'asc' });
    }
  };

  const SortIcon = ({ column }) => {
    if (sort.sort_by !== column) return <ArrowUpDown strokeWidth={1.5} className="size-3 text-slate-300" />;
    return sort.sort_dir === 'asc' ? (
      <ArrowUp strokeWidth={1.5} className="size-3 text-brand-700" />
    ) : (
      <ArrowDown strokeWidth={1.5} className="size-3 text-brand-700" />
    );
  };

  if (prospects.length === 0) {
    return <p className="px-4 py-12 text-center text-sm text-slate-400">No prospects match your filters.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: full table */}
      <div className="hidden md:block">
        <Table>
          <Table.Head>
            {!readOnly && (
              <Table.Th className="w-10">
                <Table.Checkbox checked={allSelected} onChange={(e) => onToggleSelectAll(e.target.checked)} />
              </Table.Th>
            )}
            {SORTABLE.map(({ key, label }) => (
              <Table.Th key={key}>
                <button onClick={() => handleSort(key)} className="flex items-center gap-1 hover:text-slate-700">
                  {label}
                  <SortIcon column={key} />
                </button>
              </Table.Th>
            ))}
            <Table.Th>Contact</Table.Th>
            <Table.Th>Source</Table.Th>
            <Table.Th>GDPR</Table.Th>
            <Table.Th className="text-right">Actions</Table.Th>
          </Table.Head>
          <Table.Body>
            {prospects.map((prospect) => (
              <Table.Row key={prospect.id} className="cursor-pointer" onClick={() => onRowClick(prospect)}>
                {!readOnly && (
                  <Table.Td onClick={(e) => e.stopPropagation()}>
                    <Table.Checkbox
                      checked={selected.includes(prospect.id)}
                      onChange={() => onToggleSelect(prospect.id)}
                    />
                  </Table.Td>
                )}
                <Table.Td>
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                      {initials(prospect)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{prospect.full_name}</p>
                      <p className="truncate text-xs text-slate-500">{prospect.job_title ?? '—'}</p>
                      {prospect.tags?.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {prospect.tags.slice(0, 2).map((tag) => (
                            <span key={tag.id} className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {tag.name}
                            </span>
                          ))}
                          {prospect.tags.length > 2 && (
                            <span className="text-[10px] text-slate-400">+{prospect.tags.length - 2}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Table.Td>
                <Table.Td>{prospect.company_name ?? '—'}</Table.Td>
                <Table.Td>
                  <Badge color={scoreColor(prospect.score)}>{prospect.score}</Badge>
                </Table.Td>
                <Table.Td>
                  <Badge color={stageColor(prospect.stage)} dot>
                    {stageLabel(prospect.stage)}
                  </Badge>
                </Table.Td>
                <Table.Td className="text-xs text-slate-500">{formatDate(prospect.created_at)}</Table.Td>
                <Table.Td>
                  <div className="flex flex-col gap-0.5 text-xs text-slate-500">
                    {prospect.email && (
                      <span className="flex items-center gap-1.5 truncate">
                        <Mail strokeWidth={1.5} className="size-3 shrink-0" />
                        {prospect.email}
                      </span>
                    )}
                    {prospect.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone strokeWidth={1.5} className="size-3 shrink-0" />
                        {prospect.phone}
                      </span>
                    )}
                  </div>
                </Table.Td>
                <Table.Td>
                  <Badge color="slate">{sourceLabel(prospect.source)}</Badge>
                </Table.Td>
                <Table.Td>
                  {prospect.gdpr_consent ? (
                    <Badge color="green">Consented</Badge>
                  ) : (
                    <Badge color="red">No consent</Badge>
                  )}
                </Table.Td>
                <Table.Td onClick={(e) => e.stopPropagation()}>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => onRowClick(prospect)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                    >
                      <Eye strokeWidth={1.5} className="size-4" />
                    </button>
                    {!readOnly && (
                      <button
                        onClick={() => onDelete(prospect)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 strokeWidth={1.5} className="size-4" />
                      </button>
                    )}
                  </div>
                </Table.Td>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>

      {/* Mobile: stacked cards */}
      <div className="divide-y divide-slate-100 md:hidden">
        {prospects.map((prospect) => (
          <div key={prospect.id} className="p-4" onClick={() => onRowClick(prospect)}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                {!readOnly && (
                  <Table.Checkbox
                    checked={selected.includes(prospect.id)}
                    onChange={() => onToggleSelect(prospect.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                  {initials(prospect)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{prospect.full_name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {prospect.job_title ?? '—'} {prospect.company_name ? `· ${prospect.company_name}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onRowClick(prospect)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-700"
                >
                  <Eye strokeWidth={1.5} className="size-4" />
                </button>
                {!readOnly && (
                  <button
                    onClick={() => onDelete(prospect)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 strokeWidth={1.5} className="size-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <Badge color={scoreColor(prospect.score)}>{prospect.score}</Badge>
              <Badge color={stageColor(prospect.stage)} dot>
                {stageLabel(prospect.stage)}
              </Badge>
              <Badge color="slate">{sourceLabel(prospect.source)}</Badge>
              {prospect.gdpr_consent ? (
                <Badge color="green">Consented</Badge>
              ) : (
                <Badge color="red">No consent</Badge>
              )}
            </div>

            {(prospect.email || prospect.phone) && (
              <div className="mt-2 flex flex-col gap-0.5 text-xs text-slate-500">
                {prospect.email && (
                  <span className="flex items-center gap-1.5 truncate">
                    <Mail strokeWidth={1.5} className="size-3 shrink-0" />
                    {prospect.email}
                  </span>
                )}
                {prospect.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone strokeWidth={1.5} className="size-3 shrink-0" />
                    {prospect.phone}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
