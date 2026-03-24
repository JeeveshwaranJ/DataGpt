import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, Label, LabelList
} from 'recharts';
import { suggestChart, QueryObject } from '../lib/gemini';
import { BarChart3, LineChart as LineChartIcon, PieChart as PieChartIcon, ScatterChart as ScatterChartIcon, Loader2 } from 'lucide-react';

interface ChartGeneratorProps {
  data: any[];
  query: QueryObject;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export const ChartGenerator: React.FC<ChartGeneratorProps> = ({ data, query }) => {
  const [chartType, setChartType] = useState<string>('none');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getSuggestion = async () => {
      if (!data || data.length === 0) return;
      setIsLoading(true);
      try {
        const type = await suggestChart(data, query);
        setChartType(type);
      } catch (err) {
        console.error(err);
        setChartType('none');
      } finally {
        setIsLoading(false);
      }
    };
    getSuggestion();
  }, [data, query]);

  if (isLoading) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600">
        <Loader2 className="w-8 h-8 animate-spin mb-2" />
        <p className="text-sm">Suggesting best visualization...</p>
      </div>
    );
  }

  if (chartType === 'none' || !data || data.length === 0) {
    return (
      <div className="h-[400px] flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 border-2 border-dashed border-zinc-100 dark:border-zinc-900 rounded-2xl">
        <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
        <p className="text-sm">No visualization suggested for this query.</p>
      </div>
    );
  }

  const dataKeys = Object.keys(data[0]);
  const xAxisKey = query.groupBy || dataKeys[0];
  const yAxisKey = query.aggregate || (dataKeys.includes('count') ? 'count' : dataKeys[1]);

  const formatValue = (value: any) => {
    if (typeof value === 'number') {
      return new Intl.NumberFormat('en-US', {
        maximumFractionDigits: 2,
      }).format(value);
    }
    return value;
  };

  const total = data.reduce((acc, entry) => acc + (Number(entry[yAxisKey]) || 0), 0);

  const renderChart = () => {
    switch (chartType) {
      case 'bar':
        return (
          <BarChart data={data} margin={{ top: 30, right: 30, left: 20, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxisKey} fontSize={12} tickLine={false} axisLine={false} height={50}>
              <Label value={xAxisKey} offset={0} position="insideBottom" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa' }} />
            </XAxis>
            <YAxis fontSize={12} tickLine={false} axisLine={false} width={60}>
              <Label value={yAxisKey} angle={-90} position="insideLeft" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa', textAnchor: 'middle' }} />
            </YAxis>
            <Tooltip 
              formatter={(value: any) => [formatValue(value), yAxisKey]}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
            />
            <Legend verticalAlign="top" height={36}/>
            <Bar dataKey={yAxisKey} fill="#18181b" radius={[4, 4, 0, 0]}>
              <LabelList dataKey={yAxisKey} position="top" formatter={formatValue} style={{ fontSize: '10px', fill: '#71717a', fontWeight: 500 }} />
            </Bar>
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={data} margin={{ top: 30, right: 30, left: 20, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxisKey} fontSize={12} tickLine={false} axisLine={false} height={50}>
              <Label value={xAxisKey} offset={0} position="insideBottom" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa' }} />
            </XAxis>
            <YAxis fontSize={12} tickLine={false} axisLine={false} width={60}>
              <Label value={yAxisKey} angle={-90} position="insideLeft" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa', textAnchor: 'middle' }} />
            </YAxis>
            <Tooltip 
              formatter={(value: any) => [formatValue(value), yAxisKey]}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
            />
            <Legend verticalAlign="top" height={36}/>
            <Line type="monotone" dataKey={yAxisKey} stroke="#18181b" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
              outerRadius={120}
              fill="#8884d8"
              dataKey={yAxisKey}
              nameKey={xAxisKey}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: any) => {
                const formattedValue = formatValue(value);
                const percentage = total > 0 ? ((Number(value) / total) * 100).toFixed(1) : 0;
                return [`${formattedValue} (${percentage}%)`, yAxisKey];
              }}
            />
            <Legend />
          </PieChart>
        );
      case 'scatter':
        return (
          <ScatterChart margin={{ top: 30, right: 30, left: 20, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis dataKey={xAxisKey} fontSize={12} tickLine={false} axisLine={false} height={50}>
              <Label value={xAxisKey} offset={0} position="insideBottom" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa' }} />
            </XAxis>
            <YAxis dataKey={yAxisKey} fontSize={12} tickLine={false} axisLine={false} width={60}>
              <Label value={yAxisKey} angle={-90} position="insideLeft" style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fill: '#a1a1aa', textAnchor: 'middle' }} />
            </YAxis>
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }}
              formatter={(value: any, name: string) => [formatValue(value), name]}
            />
            <Legend verticalAlign="top" height={36}/>
            <Scatter name="Data Points" data={data} fill="#18181b" />
          </ScatterChart>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-[450px] p-6 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          {chartType === 'bar' && <BarChart3 className="w-5 h-5 text-zinc-600" />}
          {chartType === 'line' && <LineChartIcon className="w-5 h-5 text-zinc-600" />}
          {chartType === 'pie' && <PieChartIcon className="w-5 h-5 text-zinc-600" />}
          {chartType === 'scatter' && <ScatterChartIcon className="w-5 h-5 text-zinc-600" />}
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 capitalize">{chartType} Chart Visualization</h3>
        </div>
        <div className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">AI Suggested</div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart() || <div>Error rendering chart</div>}
      </ResponsiveContainer>
    </div>
  );
};
