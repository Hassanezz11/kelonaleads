import { Search } from 'lucide-react';
import Input from '../UI/Input';
import Select from '../UI/Select';
import MultiSelect from '../UI/MultiSelect';
import { SOURCES, STAGES, sourceLabel, stageLabel } from '../../lib/prospectMeta';

const STAGE_OPTIONS = STAGES.map((s) => ({ value: s, label: stageLabel(s) }));
const SOURCE_OPTIONS = SOURCES.map((s) => ({ value: s, label: sourceLabel(s) }));

export default function ProspectFilters({ filters, onChange }) {
  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
      <Input
        containerClassName="w-64"
        icon={Search}
        placeholder="Search name, email, company, title..."
        value={filters.q}
        onChange={(e) => update({ q: e.target.value })}
      />

      <MultiSelect
        label="Stage"
        options={STAGE_OPTIONS}
        value={filters.stage}
        onChange={(stage) => update({ stage })}
      />

      <MultiSelect
        label="Source"
        options={SOURCE_OPTIONS}
        value={filters.source}
        onChange={(source) => update({ source })}
      />

      <div className="flex items-end gap-2">
        <Input
          label="Score min"
          type="number"
          min={0}
          max={100}
          containerClassName="w-24"
          value={filters.score_min}
          onChange={(e) => update({ score_min: e.target.value })}
        />
        <Input
          label="Score max"
          type="number"
          min={0}
          max={100}
          containerClassName="w-24"
          value={filters.score_max}
          onChange={(e) => update({ score_max: e.target.value })}
        />
      </div>

      <Select
        label="GDPR Consent"
        containerClassName="w-36"
        value={filters.gdpr_consent}
        onChange={(e) => update({ gdpr_consent: e.target.value })}
      >
        <option value="">Any</option>
        <option value="true">Consented</option>
        <option value="false">Not consented</option>
      </Select>
    </div>
  );
}
