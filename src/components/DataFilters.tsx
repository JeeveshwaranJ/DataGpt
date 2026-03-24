import React, { useState, useCallback } from 'react';
import { Filter as FilterIcon, Plus, X, Trash2, Check } from 'lucide-react';

export interface Filter {
  id: string;
  column: string;
  op: '==' | '>' | '<' | 'contains';
  value: string;
}

interface DataFiltersProps {
  columns: string[];
  onFiltersChange: (filters: Filter[]) => void;
}

export const DataFilters: React.FC<DataFiltersProps> = ({ columns, onFiltersChange }) => {
  const [filters, setFilters] = useState<Filter[]>([]);

  const addFilter = () => {
    const newFilter: Filter = {
      id: Date.now().toString(),
      column: columns[0] || '',
      op: '==',
      value: '',
    };
    const updated = [...filters, newFilter];
    setFilters(updated);
    onFiltersChange(updated);
  };

  const removeFilter = (id: string) => {
    const updated = filters.filter((f) => f.id !== id);
    setFilters(updated);
    onFiltersChange(updated);
  };

  const updateFilter = (id: string, updates: Partial<Filter>) => {
    const updated = filters.map((f) => (f.id === id ? { ...f, ...updates } : f));
    setFilters(updated);
    onFiltersChange(updated);
  };

  const clearFilters = () => {
    setFilters([]);
    onFiltersChange([]);
  };

  return (
    <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
          <FilterIcon className="w-3.5 h-3.5" />
          Data Filters
        </div>
        {filters.length > 0 && (
          <button
            onClick={clearFilters}
            className="text-[10px] font-bold uppercase tracking-tighter text-red-500 hover:text-red-600 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-3">
        {filters.map((filter) => (
          <div key={filter.id} className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
            <select
              value={filter.column}
              onChange={(e) => updateFilter(filter.id, { column: e.target.value })}
              className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            >
              {columns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>

            <select
              value={filter.op}
              onChange={(e) => updateFilter(filter.id, { op: e.target.value as any })}
              className="w-24 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            >
              <option value="==">Equals</option>
              <option value="contains">Contains</option>
              <option value=">">Greater Than</option>
              <option value="<">Less Than</option>
            </select>

            <input
              type="text"
              value={filter.value}
              onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
              placeholder="Value..."
              className="flex-1 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />

            <button
              onClick={() => removeFilter(filter.id)}
              className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        <button
          onClick={addFilter}
          className="w-full py-2 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-medium text-zinc-500 hover:border-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-3 h-3" />
          Add Filter
        </button>
      </div>

      {filters.length > 0 && (
        <div className="pt-2 flex items-center gap-2 text-[10px] text-zinc-400 italic">
          <Check className="w-3 h-3 text-emerald-500" />
          {filters.length} active filter{filters.length > 1 ? 's' : ''} applied to dataset.
        </div>
      )}
    </div>
  );
};
