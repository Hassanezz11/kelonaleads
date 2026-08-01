import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Upload } from 'lucide-react';
import AppShell from '../../components/Layout/AppShell';
import Button from '../../components/UI/Button';
import Pagination from '../../components/UI/Pagination';
import ExportMenu from '../../components/UI/ExportMenu';
import ProspectFilters from '../../components/Prospects/ProspectFilters';
import ProspectTable from '../../components/Prospects/ProspectTable';
import ProspectDrawer from '../../components/Prospects/ProspectDrawer';
import BulkActionsBar from '../../components/Prospects/BulkActionsBar';
import AddProspectModal from '../../components/Prospects/AddProspectModal';
import CSVImportModal from '../../components/Prospects/CSVImportModal';
import ScrapeProspectsModal from '../../components/Prospects/ScrapeProspectsModal';
import { prospectService } from '../../services/prospectService';
import { useAuth } from '../../contexts/AuthContext';

const DEFAULT_FILTERS = { q: '', stage: [], source: [], score_min: '', score_max: '', gdpr_consent: '' };

export default function ProspectsIndex() {
  const { isReadOnly } = useAuth();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState({ sort_by: 'created_at', sort_dir: 'desc' });
  const [page, setPage] = useState(1);
  const [prospects, setProspects] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);
  const [drawerProspectId, setDrawerProspectId] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [scrapeOpen, setScrapeOpen] = useState(false);

  const fetchProspects = useCallback(() => {
    setLoading(true);

    const params = {
      page,
      ...sort,
      q: filters.q || undefined,
      stage: filters.stage.length ? filters.stage.join(',') : undefined,
      source: filters.source.length ? filters.source.join(',') : undefined,
      score_min: filters.score_min || undefined,
      score_max: filters.score_max || undefined,
      gdpr_consent: filters.gdpr_consent || undefined,
    };

    return prospectService
      .list(params)
      .then((res) => {
        setProspects(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [page, sort, filters]);

  useEffect(() => {
    const handle = setTimeout(fetchProspects, filters.q ? 300 : 0);
    return () => clearTimeout(handle);
  }, [fetchProspects, filters.q]);

  useEffect(() => {
    setPage(1);
  }, [filters, sort]);

  const toggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleSelectAll = (checked) => {
    setSelected(checked ? prospects.map((p) => p.id) : []);
  };

  const handleDelete = async (prospect) => {
    if (!window.confirm(`Delete ${prospect.full_name}? This cannot be undone.`)) return;
    await prospectService.remove(prospect.id);
    fetchProspects();
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selected.length} prospect(s)? This cannot be undone.`)) return;
    await prospectService.bulkDelete(selected);
    setSelected([]);
    fetchProspects();
  };

  const handleBulkStage = async (stage) => {
    await prospectService.bulkUpdateStage(selected, stage);
    setSelected([]);
    fetchProspects();
  };

  const handleExportSelected = (format) => prospectService.export({ ids: selected.join(','), format });
  const handleExportAll = (format) =>
    prospectService.export({
      format,
      q: filters.q || undefined,
      stage: filters.stage.length ? filters.stage.join(',') : undefined,
      source: filters.source.length ? filters.source.join(',') : undefined,
    });

  return (
    <AppShell
      title="Prospects"
      description="Find, qualify, and manage your prospecting pipeline"
      actions={
        !isReadOnly && (
          <>
            <Button variant="secondary" size="sm" onClick={() => setScrapeOpen(true)}>
              <Search strokeWidth={1.5} className="size-3.5" />
              Find Prospects
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setImportOpen(true)}>
              <Upload strokeWidth={1.5} className="size-3.5" />
              Import CSV
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus strokeWidth={1.5} className="size-3.5" />
              Add Prospect
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        <ProspectFilters filters={filters} onChange={setFilters} />

        {!isReadOnly && selected.length > 0 && (
          <BulkActionsBar
            count={selected.length}
            onDelete={handleBulkDelete}
            onExport={handleExportSelected}
            onChangeStage={handleBulkStage}
          />
        )}

        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">{meta ? `${meta.total} total prospects` : ''}</p>
          <ExportMenu variant="ghost" label="Export all" onExport={handleExportAll} />
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading prospects&hellip;</div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <ProspectTable
              prospects={prospects}
              selected={selected}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              onRowClick={(p) => setDrawerProspectId(p.id)}
              onDelete={handleDelete}
              sort={sort}
              onSortChange={setSort}
              readOnly={isReadOnly}
            />
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        )}
      </div>

      <ProspectDrawer
        prospectId={drawerProspectId}
        open={drawerProspectId !== null}
        onClose={() => setDrawerProspectId(null)}
        onUpdated={fetchProspects}
      />

      <AddProspectModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={fetchProspects} />
      <CSVImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={fetchProspects} />
      <ScrapeProspectsModal open={scrapeOpen} onClose={() => setScrapeOpen(false)} onImported={fetchProspects} />
    </AppShell>
  );
}
