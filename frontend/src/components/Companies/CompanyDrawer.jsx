import { useEffect, useState } from 'react';
import { Building2, Globe, Link2, MapPin, Users2 } from 'lucide-react';
import Drawer from '../UI/Drawer';
import Badge from '../UI/Badge';
import { companyService } from '../../services/companyService';

function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

export default function CompanyDrawer({ companyId, open, onClose }) {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !companyId) return;

    setLoading(true);
    companyService
      .get(companyId)
      .then(setCompany)
      .finally(() => setLoading(false));
  }, [open, companyId]);

  return (
    <Drawer open={open} onClose={onClose} title={company?.name ?? 'Company'} subtitle={company?.sector}>
      {loading || !company ? (
        <div className="flex h-40 items-center justify-center text-sm text-slate-400">Loading&hellip;</div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-2 text-sm text-slate-700">
            {company.website && (
              <p className="flex items-center gap-2">
                <Globe strokeWidth={1.5} className="size-4 text-slate-400" />
                <a href={company.website} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">
                  {company.website}
                </a>
              </p>
            )}
            {company.linkedin_url && (
              <p className="flex items-center gap-2">
                <Link2 strokeWidth={1.5} className="size-4 text-slate-400" />
                <a href={company.linkedin_url} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">
                  {company.linkedin_url}
                </a>
              </p>
            )}
            {(company.city || company.country) && (
              <p className="flex items-center gap-2">
                <MapPin strokeWidth={1.5} className="size-4 text-slate-400" />
                {[company.city, company.country].filter(Boolean).join(', ')}
              </p>
            )}
            {company.size && (
              <p className="flex items-center gap-2">
                <Users2 strokeWidth={1.5} className="size-4 text-slate-400" />
                {company.size} employees
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-slate-200 p-3 text-center">
              <p className="text-lg font-semibold text-slate-900">{company.contacts_count ?? company.contacts?.length ?? 0}</p>
              <p className="text-xs text-slate-500">Contacts</p>
            </div>
            <div className="rounded-md border border-slate-200 p-3 text-center">
              <p className="text-lg font-semibold text-slate-900">{company.deals_count ?? company.deals?.length ?? 0}</p>
              <p className="text-xs text-slate-500">Deals</p>
            </div>
            <div className="rounded-md border border-slate-200 p-3 text-center">
              <p className="text-lg font-semibold text-brand-700">
                {formatCurrency(company.open_pipeline_total ?? 0)}
              </p>
              <p className="text-xs text-slate-500">Open pipeline</p>
            </div>
          </div>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Building2 strokeWidth={1.5} className="size-3.5" /> Contacts
            </h3>
            {company.contacts?.length ? (
              <ul className="space-y-2">
                {company.contacts.map((contact) => (
                  <li key={contact.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{contact.full_name}</p>
                      <p className="text-xs text-slate-500">{contact.job_title ?? '—'}</p>
                    </div>
                    <span className="text-xs text-slate-500">{contact.email}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No linked contacts yet.</p>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Deals</h3>
            {company.deals?.length ? (
              <ul className="space-y-2">
                {company.deals.map((deal) => (
                  <li key={deal.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{deal.title}</p>
                      <p className="text-xs text-slate-500">{formatCurrency(deal.amount, deal.currency)}</p>
                    </div>
                    {deal.stage && (
                      <Badge color={deal.stage.color} dot>
                        {deal.stage.name}
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No deals yet.</p>
            )}
          </section>
        </div>
      )}
    </Drawer>
  );
}
