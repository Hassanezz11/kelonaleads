import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { tagService } from '../../services/tagService';
import { cn } from '../../lib/cn';

export default function TagInput({ value = [], onChange, label = 'Tags' }) {
  const [draft, setDraft] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    tagService.list().then(setSuggestions).catch(() => {});
  }, []);

  const addTag = (name) => {
    const trimmed = name.trim();
    if (!trimmed || value.includes(trimmed)) {
      setDraft('');
      return;
    }
    onChange([...value, trimmed]);
    setDraft('');
  };

  const removeTag = (name) => onChange(value.filter((t) => t !== name));

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === 'Backspace' && draft === '' && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  const availableSuggestions = suggestions
    .map((t) => t.name)
    .filter((name) => !value.includes(name) && name.toLowerCase().includes(draft.toLowerCase()) && draft.length > 0);

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-slate-600">{label}</label>}
      <div className="relative">
        <div className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1.5 focus-within:ring-2 focus-within:ring-brand-600/30 focus-within:border-brand-600">
          {value.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
            >
              {tag}
              <button type="button" onClick={() => removeTag(tag)} className="text-slate-400 hover:text-slate-600">
                <X strokeWidth={1.5} className="size-3" />
              </button>
            </span>
          ))}
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => addTag(draft)}
            placeholder={value.length === 0 ? 'Add a tag and press Enter' : ''}
            className="min-w-[6rem] flex-1 border-none text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        {availableSuggestions.length > 0 && (
          <div className="absolute left-0 top-full z-20 mt-1 w-full rounded-md border border-slate-200 bg-white py-1 shadow-lg">
            {availableSuggestions.slice(0, 5).map((name) => (
              <button
                key={name}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(name);
                }}
                className={cn('block w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50')}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
