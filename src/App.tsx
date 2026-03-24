import React, { useState, useEffect, useCallback } from 'react';
import { FileLoader } from './components/FileLoader';
import { DatasetSummary } from './components/DatasetSummary';
import { ChatAgent } from './components/ChatAgent';
import { ChartGenerator } from './components/ChartGenerator';
import { PredictionPanel } from './components/PredictionPanel';
import { DataView } from './components/DataView';
import { DataFilters, Filter } from './components/DataFilters';
import { getDatasetSummary, DatasetSummary as SummaryType, DataRow } from './lib/dataUtils';
import { analyzeDataset, QueryObject } from './lib/gemini';
import { Sparkles, Database, MessageSquare, BarChart3, TrendingUp, Github, Info, Search, LayoutDashboard, Table } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [data, setData] = useState<DataRow[]>([]);
  const [filteredData, setFilteredData] = useState<DataRow[]>([]);
  const [manualFilters, setManualFilters] = useState<Filter[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [summary, setSummary] = useState<SummaryType | null>(null);
  const [insights, setInsights] = useState<string | null>(null);
  const [queryResult, setQueryResult] = useState<any[] | null>(null);
  const [activeQuery, setActiveQuery] = useState<QueryObject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'chat' | 'prediction' | 'data_view'>('overview');

  useEffect(() => {
    if (!data.length) {
      setFilteredData([]);
      return;
    }

    let result = [...data];
    manualFilters.forEach((filter) => {
      if (!filter.value) return;
      result = result.filter((row) => {
        const val = row[filter.column];
        switch (filter.op) {
          case '==': return String(val) === filter.value;
          case '>': return Number(val) > Number(filter.value);
          case '<': return Number(val) < Number(filter.value);
          case 'contains': return String(val).toLowerCase().includes(filter.value.toLowerCase());
          default: return true;
        }
      });
    });

    setFilteredData(result);
    setSummary(getDatasetSummary(result));
  }, [data, manualFilters]);

  const handleDataLoaded = async (newData: DataRow[], name: string) => {
    setIsLoading(true);
    setData(newData);
    setFileName(name);
    const newSummary = getDatasetSummary(newData);
    setSummary(newSummary);
    setQueryResult(null);
    setActiveQuery(null);
    setActiveTab('overview');

    try {
      const newInsights = await analyzeDataset(newSummary, name);
      setInsights(newInsights);
    } catch (err) {
      console.error(err);
      setInsights("Failed to generate insights.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQueryResult = useCallback((result: any[], query: QueryObject) => {
    setQueryResult(result);
    setActiveQuery(query);
  }, []);

  const handleDataModify = useCallback((type: 'update' | 'add' | 'delete', targetRow?: number, newData?: any) => {
    setData(prevData => {
      const updatedData = [...prevData];
      if (type === 'update' && targetRow !== undefined) {
        updatedData[targetRow] = { ...updatedData[targetRow], ...newData };
      } else if (type === 'add') {
        updatedData.push(newData);
      } else if (type === 'delete' && targetRow !== undefined) {
        updatedData.splice(targetRow, 1);
      }
      return updatedData;
    });
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white dark:text-zinc-900" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">DataGPT</h1>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!data.length ? (
          <div className="max-w-2xl mx-auto py-20 space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                Chat With Your Data.
              </h2>
              <p className="text-lg text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
                Upload your CSV or Excel files and let AI analyze, visualize, and predict trends for you.
              </p>
            </div>
            <FileLoader onDataLoaded={handleDataLoaded} isLoading={isLoading} error={null} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8">
              {[
                { icon: Search, title: "Natural Language", desc: "Ask questions like 'Show monthly sales trend'" },
                { icon: BarChart3, title: "Auto Charts", desc: "AI suggests the best visualization for your data" },
                { icon: TrendingUp, title: "Predictions", desc: "Forecast future trends with a single click" }
              ].map((item, i) => (
                <div key={i} className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm space-y-2">
                  <item.icon className="w-5 h-5 text-zinc-400" />
                  <h3 className="font-semibold text-sm">{item.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar / Navigation */}
            <aside className="lg:col-span-3 space-y-6">
              <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
                  <Database className="w-3.5 h-3.5" />
                  Active Dataset
                </div>
                <div className="flex items-center gap-3 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-100 dark:border-zinc-700">
                  <div className="w-10 h-10 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center shrink-0">
                    <Database className="w-5 h-5 text-white dark:text-zinc-900" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{fileName}</p>
                    <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">{summary?.rowCount.toLocaleString()} rows</p>
                  </div>
                </div>
                <button 
                  onClick={() => setData([])}
                  className="w-full py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                  Upload New File
                </button>
              </div>

              <DataFilters 
                key={fileName || 'empty'}
                columns={getDatasetSummary(data).columns} 
                onFiltersChange={setManualFilters} 
              />

              <nav className="space-y-1">
                {[
                  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
                  { id: 'data_view', icon: Table, label: 'Data View' },
                  { id: 'chat', icon: MessageSquare, label: 'Chat Agent' },
                  { id: 'prediction', icon: TrendingUp, label: 'Predictions' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      activeTab === item.id 
                        ? 'bg-zinc-900 text-white shadow-md' 
                        : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
              </nav>

              {insights && (
                <div className="p-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl shadow-lg space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-60">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Insights
                  </div>
                  <div className="text-xs leading-relaxed prose prose-invert dark:prose-neutral prose-sm max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: insights.replace(/\n/g, '<br/>') }} />
                  </div>
                </div>
              )}
            </aside>

            {/* Main Content Area */}
            <div className="lg:col-span-9 space-y-8">
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && summary && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-8"
                  >
                    <section className="space-y-4">
                      <div className="flex items-center gap-2">
                        <Info className="w-5 h-5 text-zinc-400" />
                        <h3 className="font-semibold text-lg">Dataset Summary</h3>
                      </div>
                      <DatasetSummary summary={summary} />
                    </section>
                  </motion.div>
                )}

                {activeTab === 'data_view' && (
                  <motion.div
                    key="data_view"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <DataView data={filteredData} fileName={fileName} />
                  </motion.div>
                )}

                {activeTab === 'chat' && (
                  <motion.div
                    key="chat"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="grid grid-cols-1 xl:grid-cols-2 gap-8"
                  >
                    <ChatAgent 
                      data={filteredData} 
                      columns={summary?.columns || []} 
                      dataTypes={summary?.dataTypes || {}} 
                      fileName={fileName}
                      onQueryResult={handleQueryResult}
                      onDataModify={handleDataModify}
                    />
                    <div className="space-y-8">
                      {queryResult && activeQuery ? (
                        <ChartGenerator data={queryResult} query={activeQuery} />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 border-2 border-dashed border-zinc-100 dark:border-zinc-900 rounded-2xl p-12 text-center">
                          <BarChart3 className="w-12 h-12 mb-4 opacity-20" />
                          <p className="text-sm">Ask a question to generate a visualization.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'prediction' && (
                  <motion.div
                    key="prediction"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-3xl mx-auto"
                  >
                    <PredictionPanel data={filteredData} columns={summary?.columns || []} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-12 border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-zinc-400">
            <Sparkles className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Powered by Gemini AI</span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            &copy; 2026 DataGPT — Chat With Your Data. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
