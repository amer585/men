'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

interface SearchableComboboxProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
  required?: boolean;
}

export function SearchableCombobox({
  label,
  value,
  onChange,
  options,
  placeholder,
  required = false,
}: SearchableComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const inputId = useId();

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, search]);

  return (
    <div ref={ref} className="relative">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
      >
        {label}
        {required && <span className="mr-1 text-[#e11d48] dark:text-rose-400">*</span>}
      </label>

      <div className="relative">
        <input
          id={inputId}
          type="text"
          value={isOpen ? search : value}
          onFocus={() => {
            setSearch(value);
            setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          onChange={(e) => {
            const v = e.target.value;
            setSearch(v);
            onChange(v);
            if (!isOpen) setIsOpen(true);
          }}
          placeholder={isOpen ? 'ابحث أو اكتب قيمة مخصصة...' : placeholder}
          required={required}
          className="field-input pl-9"
        />
        <button
          type="button"
          onClick={() => {
            if (!isOpen) setSearch(value);
            setIsOpen((v) => !v);
          }}
          tabIndex={-1}
          aria-label="عرض القائمة"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200"
        >
          {isOpen ? <Search className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {isOpen && (
        <div
          role="listbox"
          className="absolute z-40 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-[#e6e8ec] bg-white p-1.5 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.14)] dark:border-[#1f2937] dark:bg-[#111622] dark:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.65)]"
        >
          {filtered.length > 0 ? (
            filtered.map((opt) => {
              const selected = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt);
                    setSearch(opt);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-right text-xs transition-colors ${
                    selected
                      ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-[#1e2736] dark:text-white'
                      : 'font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#182030]'
                  }`}
                >
                  <span className="truncate">{opt}</span>
                  {selected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-slate-900 dark:text-white" />
                  )}
                </button>
              );
            })
          ) : (
            <div className="px-3 py-2.5 text-center text-xs text-slate-500 dark:text-slate-400">
              سيتم حفظ القيمة المخصصة:{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">{search}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
