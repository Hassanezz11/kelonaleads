import { Trash2 } from 'lucide-react';
import Button from '../UI/Button';
import Select from '../UI/Select';
import ExportMenu from '../UI/ExportMenu';
import { STAGES, stageLabel } from '../../lib/prospectMeta';

export default function BulkActionsBar({ count, onDelete, onExport, onChangeStage }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5">
      <p className="text-sm font-medium text-brand-800">{count} selected</p>
      <div className="flex items-center gap-2">
        <Select
          className="h-8 text-xs"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) onChangeStage(e.target.value);
            e.target.value = '';
          }}
        >
          <option value="" disabled>
            Change stage&hellip;
          </option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {stageLabel(s)}
            </option>
          ))}
        </Select>
        <ExportMenu onExport={onExport} />
        <Button variant="danger" size="sm" onClick={onDelete}>
          <Trash2 strokeWidth={1.5} className="size-3.5" />
          Delete
        </Button>
      </div>
    </div>
  );
}
