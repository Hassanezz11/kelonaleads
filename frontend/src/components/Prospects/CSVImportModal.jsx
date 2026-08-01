import { useRef, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, UploadCloud } from 'lucide-react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Select from '../UI/Select';
import { importService } from '../../services/importService';

const FIELD_OPTIONS = [
  { value: '', label: "Don't import" },
  { value: 'first_name', label: 'First name' },
  { value: 'last_name', label: 'Last name' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'job_title', label: 'Job title' },
  { value: 'company_name', label: 'Company name' },
  { value: 'company_website', label: 'Company website' },
  { value: 'linkedin_url', label: 'LinkedIn URL' },
  { value: 'source', label: 'Source' },
  { value: 'score', label: 'Score' },
  { value: 'stage', label: 'Stage' },
  { value: 'gdpr_consent', label: 'GDPR consent' },
  { value: 'tags', label: 'Tags' },
];

export default function CSVImportModal({ open, onClose, onImported }) {
  const [step, setStep] = useState('upload');
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [mapping, setMapping] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const reset = () => {
    setStep('upload');
    setFile(null);
    setPreview(null);
    setMapping({});
    setResult(null);
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setLoading(true);
    setError(null);

    try {
      const data = await importService.preview(selectedFile);
      setPreview(data);
      setMapping(data.suggested_mapping);
      setStep('mapping');
    } catch {
      setError('Could not read this file. Please check the format and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await importService.import({ importId: preview.import_id, mapping });
      setResult(data);
      setStep('result');
      onImported?.();
    } catch {
      setError('Import failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Import Prospects"
      description="Upload a CSV or Excel file and map its columns to prospect fields"
      size="2xl"
      footer={
        step === 'mapping' ? (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleImport} loading={loading}>
              Import {preview?.total_rows ?? 0} rows
            </Button>
          </>
        ) : step === 'result' ? (
          <Button onClick={handleClose}>Done</Button>
        ) : null
      }
    >
      {error && <p className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      {step === 'upload' && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-16 text-center transition-colors ${
            dragActive ? 'border-brand-600 bg-brand-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <UploadCloud strokeWidth={1.5} className="size-10 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700">
            {loading ? 'Reading file…' : 'Drop your CSV or Excel file here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-400">CSV or Excel (.xlsx) files up to 10MB</p>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv,.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      )}

      {step === 'mapping' && preview && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <FileSpreadsheet strokeWidth={1.5} className="size-4 text-brand-700" />
            {file?.name} &middot; {preview.total_rows} rows detected
          </div>

          <div className="overflow-x-auto rounded-md border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50">
                <tr>
                  {preview.headers.map((header) => (
                    <th key={header} className="whitespace-nowrap px-3 py-2 font-semibold text-slate-600">
                      {header}
                      <Select
                        className="mt-1 h-8 text-xs"
                        value={mapping[header] ?? ''}
                        onChange={(e) => setMapping((m) => ({ ...m, [header]: e.target.value || null }))}
                      >
                        {FIELD_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {preview.sample_rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j} className="whitespace-nowrap px-3 py-2 text-slate-500">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <CheckCircle2 strokeWidth={1.5} className="size-10 text-emerald-600" />
          <p className="text-sm font-medium text-slate-900">
            Imported {result.imported} prospect{result.imported === 1 ? '' : 's'}
          </p>
          {result.skipped > 0 && (
            <p className="text-xs text-slate-500">{result.skipped} row(s) skipped due to missing name data.</p>
          )}
          {result.duplicates_skipped > 0 && (
            <p className="text-xs text-slate-500">
              {result.duplicates_skipped} row(s) skipped as likely duplicates of existing prospects.
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
