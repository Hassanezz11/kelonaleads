import { Link } from 'react-router-dom';
import { ArrowRight, KanbanSquare, Mail, Search, ShieldCheck } from 'lucide-react';
import Button from '../components/UI/Button';

const FEATURES = [
  {
    icon: Search,
    title: 'Find prospects automatically',
    desc: 'Search Google Maps by keyword and location — new companies land in your CRM as leads, deduplicated automatically.',
  },
  {
    icon: Mail,
    title: 'AI-drafted outreach',
    desc: 'Personalized cold emails written by a local AI model, with real open/click tracking once they’re sent.',
  },
  {
    icon: KanbanSquare,
    title: 'Visual sales pipeline',
    desc: 'Drag deals through custom stages and see expected revenue update live, based on each stage’s win probability.',
  },
  {
    icon: ShieldCheck,
    title: 'Built-in team controls',
    desc: 'Five permission levels, optional two-factor authentication, and row-level data isolation between reps.',
  },
];

const MOCK_COLUMNS = [
  { name: 'Prospect', color: 'bg-slate-300', cards: [{ w: '86%' }, { w: '64%' }] },
  { name: 'Négociation', color: 'bg-accent-500', cards: [{ w: '72%' }] },
  { name: 'Gagnée', color: 'bg-emerald-500', cards: [{ w: '90%' }, { w: '58%' }, { w: '76%' }] },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-brand-700 text-sm font-bold text-white">
            K
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">Kelonaleads</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/login">
            <Button variant="ghost" size="sm">
              Log in
            </Button>
          </Link>
          <Link to="/register">
            <Button size="sm">Get started</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              Prospecting &middot; Pipeline &middot; AI outreach
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Find the right companies.
              <br />
              Close the right deals.
            </h1>
            <p className="mt-5 max-w-md text-base text-slate-600">
              Kelonaleads is a CRM built for sales teams who prospect, not just track. Search for new
              customers, draft outreach with AI, and run your pipeline — in one place.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <Link to="/register">
                <Button size="lg">
                  Create your account
                  <ArrowRight strokeWidth={1.5} className="size-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Log in
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Sales Pipeline</p>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                Live forecast
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {MOCK_COLUMNS.map((col) => (
                <div key={col.name} className="rounded-lg bg-white p-2.5 shadow-sm">
                  <div className="mb-2 flex items-center gap-1.5">
                    <span className={`size-1.5 rounded-full ${col.color}`} />
                    <p className="text-[11px] font-medium text-slate-600">{col.name}</p>
                  </div>
                  <div className="space-y-1.5">
                    {col.cards.map((card, i) => (
                      <div key={i} className="rounded-md border border-slate-100 bg-slate-50 p-2">
                        <div className="h-1.5 rounded-full bg-slate-200" style={{ width: card.w }} />
                        <div className="mt-1.5 h-1.5 w-1/3 rounded-full bg-slate-200" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-slate-100 py-16">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title}>
                  <span className="flex size-9 items-center justify-center rounded-md bg-brand-50 text-brand-700">
                    <Icon strokeWidth={1.5} className="size-4.5" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-8">
        <p className="mx-auto max-w-6xl px-6 text-xs text-slate-400">
          &copy; {new Date().getFullYear()} Kelonaleads. CRM &amp; prospecting platform for your sales team.
        </p>
      </footer>
    </div>
  );
}
