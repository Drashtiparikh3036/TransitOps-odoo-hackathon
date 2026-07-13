import { useState } from 'react';
import { Filter, X } from 'lucide-react';
import Button from './Button.jsx';
import { motion, AnimatePresence } from 'framer-motion';

export default function FilterPanel({
  filters, // Array of { key, label, type (select/date/text), options (if select) }
  onApply,
  onReset,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});

  const handleChange = (key, value) => {
    setActiveFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    onApply(activeFilters);
    setIsOpen(false);
  };

  const handleReset = () => {
    setActiveFilters({});
    onReset();
    setIsOpen(false);
  };

  const hasActiveFilters = Object.values(activeFilters).some((v) => v !== '' && v !== undefined && v !== null);

  return (
    <div className="relative">
      <Button
        variant={hasActiveFilters ? 'primary' : 'outline'}
        leftIcon={<Filter size={16} />}
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        Filters
        {hasActiveFilters && (
          <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500"></span>
        )}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute right-0 top-full z-40 mt-2 w-72 origin-top-right rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-800"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-700">
              <h4 className="font-semibold text-slate-900 dark:text-white">Filters</h4>
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {filters.map((f) => (
                <div key={f.key}>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {f.label}
                  </label>
                  {f.type === 'select' ? (
                    <select
                      value={activeFilters[f.key] || ''}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="">All</option>
                      {f.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === 'date' ? (
                    <input
                      type="date"
                      value={activeFilters[f.key] || ''}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  ) : (
                    <input
                      type="text"
                      value={activeFilters[f.key] || ''}
                      onChange={(e) => handleChange(f.key, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      placeholder={`Filter by ${f.label.toLowerCase()}...`}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Reset
              </Button>
              <Button variant="primary" size="sm" onClick={handleApply}>
                Apply
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
