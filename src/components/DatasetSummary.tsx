import React from 'react';
import { DatasetSummary as SummaryType } from '../lib/dataUtils';
import { Table, LayoutGrid, Type, AlertCircle, BarChart3 } from 'lucide-react';

interface DatasetSummaryProps {
  summary: SummaryType;
}

export const DatasetSummary: React.FC<DatasetSummaryProps> = ({ summary }) => {
  if (!summary || summary.rowCount === 0) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <Table className="w-3.5 h-3.5" />
            Rows
          </div>
          <div className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {summary.rowCount.toLocaleString()}
          </div>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <LayoutGrid className="w-3.5 h-3.5" />
            Columns
          </div>
          <div className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {summary.columnCount}
          </div>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <AlertCircle className="w-3.5 h-3.5" />
            Missing Values
          </div>
          <div className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {Object.values(summary.missingValues).reduce((a: number, b: number) => a + b, 0)}
          </div>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs uppercase tracking-wider font-semibold mb-1">
            <Type className="w-3.5 h-3.5" />
            Data Types
          </div>
          <div className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {new Set(Object.values(summary.dataTypes)).size}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-4 py-3 font-semibold">Column Name</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Missing</th>
              <th className="px-4 py-3 font-semibold">Stats (Min / Max / Avg)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {summary.columns.map((col) => (
              <tr key={col} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{col}</td>
                <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400">
                  <span className="px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded text-[10px] uppercase font-bold tracking-tighter">
                    {summary.dataTypes[col]}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 font-mono">
                  {summary.missingValues[col]}
                </td>
                <td className="px-4 py-3 text-zinc-500 dark:text-zinc-400 font-mono text-xs">
                  {summary.statistics[col] ? (
                    <div className="flex gap-2">
                      <span className="text-zinc-400">min:</span> {summary.statistics[col].min.toFixed(2)}
                      <span className="text-zinc-400">max:</span> {summary.statistics[col].max.toFixed(2)}
                      <span className="text-zinc-400">avg:</span> {summary.statistics[col].avg.toFixed(2)}
                    </div>
                  ) : (
                    <span className="text-zinc-300 dark:text-zinc-700 italic">N/A</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
