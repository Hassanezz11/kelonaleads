import { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import AppShell from '../../components/Layout/AppShell';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Table from '../../components/UI/Table';
import Pagination from '../../components/UI/Pagination';
import AddCompanyModal from '../../components/Companies/AddCompanyModal';
import CompanyDrawer from '../../components/Companies/CompanyDrawer';
import { companyService } from '../../services/companyService';
import { useAuth } from '../../contexts/AuthContext';

export default function CompaniesIndex() {
  const { isReadOnly } = useAuth();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [drawerCompanyId, setDrawerCompanyId] = useState(null);

  const fetchCompanies = useCallback(() => {
    setLoading(true);

    return companyService
      .list({ page, q: q || undefined })
      .then((res) => {
        setCompanies(res.data);
        setMeta(res.meta);
      })
      .finally(() => setLoading(false));
  }, [page, q]);

  useEffect(() => {
    const handle = setTimeout(fetchCompanies, q ? 300 : 0);
    return () => clearTimeout(handle);
  }, [fetchCompanies, q]);

  useEffect(() => {
    setPage(1);
  }, [q]);

  return (
    <AppShell
      title="Companies"
      description="Accounts and organizations linked to your prospects"
      actions={
        !isReadOnly && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus strokeWidth={1.5} className="size-3.5" />
            Add Company
          </Button>
        )
      }
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <Input
            icon={Search}
            placeholder="Search company name, website, sector..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            containerClassName="w-80"
          />
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Loading companies&hellip;</div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            {companies.length === 0 ? (
              <p className="px-4 py-12 text-center text-sm text-slate-400">No companies match your search.</p>
            ) : (
              <>
                {/* Desktop / tablet: full table */}
                <div className="hidden md:block">
                  <Table>
                    <Table.Head>
                      <Table.Th>Company</Table.Th>
                      <Table.Th>Sector</Table.Th>
                      <Table.Th>Size</Table.Th>
                      <Table.Th>Location</Table.Th>
                      <Table.Th>Contacts</Table.Th>
                      <Table.Th>Deals</Table.Th>
                    </Table.Head>
                    <Table.Body>
                      {companies.map((company) => (
                        <Table.Row key={company.id} className="cursor-pointer" onClick={() => setDrawerCompanyId(company.id)}>
                          <Table.Td>
                            <p className="font-medium text-slate-900">{company.name}</p>
                            <p className="text-xs text-slate-500">{company.website}</p>
                          </Table.Td>
                          <Table.Td>{company.sector ?? '—'}</Table.Td>
                          <Table.Td>{company.size ?? '—'}</Table.Td>
                          <Table.Td>{[company.city, company.country].filter(Boolean).join(', ') || '—'}</Table.Td>
                          <Table.Td>{company.contacts_count ?? 0}</Table.Td>
                          <Table.Td>{company.deals_count ?? 0}</Table.Td>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table>
                </div>

                {/* Mobile: stacked cards */}
                <div className="divide-y divide-slate-100 md:hidden">
                  {companies.map((company) => (
                    <div key={company.id} className="p-4" onClick={() => setDrawerCompanyId(company.id)}>
                      <p className="font-medium text-slate-900">{company.name}</p>
                      <p className="text-xs text-slate-500">{company.website}</p>
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{company.sector ?? '—'}</span>
                        <span>{company.size ?? '—'}</span>
                        <span>{[company.city, company.country].filter(Boolean).join(', ') || '—'}</span>
                      </div>
                      <div className="mt-2 flex gap-3 text-xs text-slate-500">
                        <span>{company.contacts_count ?? 0} contacts</span>
                        <span>{company.deals_count ?? 0} deals</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        )}
      </div>

      <AddCompanyModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={fetchCompanies} />
      <CompanyDrawer companyId={drawerCompanyId} open={drawerCompanyId !== null} onClose={() => setDrawerCompanyId(null)} />
    </AppShell>
  );
}
