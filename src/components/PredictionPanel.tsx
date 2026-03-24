import React, { useState } from 'react';
import { TrendingUp, Calendar, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { predictNextMonths } from '../lib/gemini';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface PredictionPanelProps {
  data: any[];
  columns: string[];
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({ data, columns }) => {
  const [timeCol, setTimeCol] = useState('');
  const [valCol, setValCol] = useState('');
  const [predictions, setPredictions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = async () => {
    if (!timeCol || !valCol) {
      setError('Please select both a time column and a value column.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await predictNextMonths(data, timeCol, valCol);
      setPredictions(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate prediction.');
    } finally {
      setIsLoading(false);
    }
  };

  const combinedData = [...data.slice(-12), ...predictions.map(p => ({ ...p, isPrediction: true }))];

  return (
    <div className="p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">AI Prediction Module</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">Time Column</label>
          <select 
            value={timeCol}
            onChange={(e) => setTimeCol(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
          >
            <option value="">Select column...</option>
            {columns.map(col => <option key={col} value={col}>{col}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">Value Column</label>
          <select 
            value={valCol}
            onChange={(e) => setValCol(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
          >
            <option value="">Select column...</option>
            {columns.map(col => <option key={col} value={col}>{col}</option>)}
          </select>
        </div>
      </div>

      <button
        onClick={handlePredict}
        disabled={isLoading || !timeCol || !valCol}
        className="w-full py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
        Predict Next 3 Months
      </button>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {predictions.length > 0 && (
        <div className="space-y-4">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={combinedData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey={timeCol} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey={valCol} 
                  stroke="#18181b" 
                  strokeWidth={2} 
                  dot={(props: any) => props.payload.isPrediction ? <circle cx={props.cx} cy={props.cy} r={4} fill="#10b981" stroke="none" /> : <circle cx={props.cx} cy={props.cy} r={2} fill="#18181b" stroke="none" />}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-3 text-emerald-800 text-sm">
            <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold mb-1">Prediction Generated Successfully</p>
              <p className="opacity-80">The dashed line represents the AI-forecasted values for the next 3 months based on historical trends.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
