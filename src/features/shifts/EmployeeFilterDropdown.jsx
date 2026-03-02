import { useState, useRef, useEffect } from 'react';

const ALL_VALUE = '__all__';

export function EmployeeFilterDropdown({ employees = [], value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      (e.id && String(e.id).toLowerCase().includes(search.toLowerCase()))
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel =
    value === ALL_VALUE
      ? 'All'
      : employees.find((e) => e.id === value)?.name ?? 'All';

  const handleSelect = (id) => {
    onChange(id);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white min-w-[160px] text-left hover:border-slate-400"
      >
        <span className="truncate flex-1">{selectedLabel}</span>
        <svg
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg z-20 py-1">
          <div className="px-2 pb-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              autoFocus
            />
          </div>
          <button
            type="button"
            onClick={() => handleSelect(ALL_VALUE)}
            className={`w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
              value === ALL_VALUE ? 'bg-primary-50 text-primary-700 font-medium' : 'text-slate-700'
            }`}
          >
            All
          </button>
          {filtered.map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => handleSelect(emp.id)}
              className={`w-full px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                value === emp.id ? 'bg-primary-50 text-primary-700 font-medium' : 'text-slate-700'
              }`}
            >
              {emp.name}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-3 py-2 text-sm text-slate-500">No matches</div>
          )}
        </div>
      )}
    </div>
  );
}
