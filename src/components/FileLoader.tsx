import React, { useCallback } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { parseFile } from '../lib/dataUtils';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FileLoaderProps {
  onDataLoaded: (data: any[], fileName: string) => void;
  isLoading: boolean;
  error: string | null;
}

export const FileLoader: React.FC<FileLoaderProps> = ({ onDataLoaded, isLoading, error }) => {
  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await parseFile(file);
      onDataLoaded(data, file.name);
    } catch (err: any) {
      console.error(err);
    }
  }, [onDataLoaded]);

  return (
    <div className="w-full">
      <label
        htmlFor="file-upload"
        className={cn(
          "relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
          "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/50 dark:hover:bg-zinc-900 dark:hover:border-zinc-600",
          isLoading && "opacity-50 cursor-not-allowed pointer-events-none"
        )}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Upload className="w-10 h-10 mb-3 text-zinc-400" />
          <p className="mb-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            CSV or Excel (XLSX) files
          </p>
        </div>
        <input
          id="file-upload"
          type="file"
          className="hidden"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileChange}
          disabled={isLoading}
        />
      </label>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {isLoading && (
        <div className="mt-4 flex items-center gap-3 text-zinc-500 text-sm">
          <div className="w-4 h-4 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          Processing dataset...
        </div>
      )}
    </div>
  );
};
