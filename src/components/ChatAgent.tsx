import React, { useState, useCallback } from 'react';
import { Send, MessageSquare, Bot, User, Table, BarChart3, Loader2, AlertCircle, X } from 'lucide-react';
import { processQuery, QueryObject } from '../lib/gemini';
import { executeQuery, DataRow } from '../lib/dataUtils';
import { motion, AnimatePresence } from 'motion/react';

import ReactMarkdown from 'react-markdown';

interface ChatAgentProps {
  data: DataRow[];
  columns: string[];
  dataTypes: any;
  fileName: string | null;
  onQueryResult: (result: any[], query: QueryObject) => void;
  onDataModify: (type: 'update' | 'add' | 'delete', targetRow?: number, newData?: any) => void;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  queryResult?: any[];
  queryObject?: QueryObject;
  pendingAction?: {
    type: 'update' | 'add' | 'delete';
    targetRow?: number;
    newData?: any;
  };
  status?: 'pending' | 'confirmed' | 'cancelled';
}

export const ChatAgent: React.FC<ChatAgentProps> = ({ data, columns, dataTypes, fileName, onQueryResult, onDataModify }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingActionMsgId, setPendingActionMsgId] = useState<string | null>(null);

  const handleConfirmAction = (msgId: string) => {
    const msgToConfirm = messages.find(m => m.id === msgId);
    if (msgToConfirm?.pendingAction) {
      onDataModify(msgToConfirm.pendingAction.type, msgToConfirm.pendingAction.targetRow, msgToConfirm.pendingAction.newData);
      
      setMessages(prev => prev.map(msg => {
        if (msg.id === msgId) {
          return { 
            ...msg, 
            status: 'confirmed', 
            content: `✅ Successfully ${msg.pendingAction.type}d the data. Changes are now visible in the Data View.` 
          };
        }
        return msg;
      }));
    }
    setShowConfirmModal(false);
    setPendingActionMsgId(null);
  };

  const handleCancelAction = (msgId: string) => {
    setMessages(prev => prev.map(msg => {
      if (msg.id === msgId) {
        return { ...msg, status: 'cancelled', content: '❌ Action cancelled.' };
      }
      return msg;
    }));
    setShowConfirmModal(false);
    setPendingActionMsgId(null);
  };

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const queryObject = await processQuery(input, columns, dataTypes, fileName);
      if (queryObject) {
        if (queryObject.type === 'info') {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `The active dataset is "${fileName || 'Untitled'}". It contains ${data.length} rows and ${columns.length} columns: ${columns.join(', ')}.`,
          };
          setMessages((prev) => [...prev, assistantMessage]);
        } else if (queryObject.type === 'modification') {
          let actionDesc = "";
          if (queryObject.modificationType === 'update') {
            actionDesc = `Update row ${queryObject.targetRow! + 1} with: ${JSON.stringify(queryObject.newData, null, 2)}`;
          } else if (queryObject.modificationType === 'add') {
            actionDesc = `Add a new row: ${JSON.stringify(queryObject.newData, null, 2)}`;
          } else if (queryObject.modificationType === 'delete') {
            actionDesc = `Delete row ${queryObject.targetRow! + 1}`;
          }

          const msgId = (Date.now() + 1).toString();
          const assistantMessage: Message = {
            id: msgId,
            role: 'assistant',
            content: `I've prepared the following modification:\n\n\`\`\`json\n${actionDesc}\n\`\`\`\n\nPlease confirm if you want to proceed.`,
            pendingAction: {
              type: queryObject.modificationType!,
              targetRow: queryObject.targetRow,
              newData: queryObject.newData
            },
            status: 'pending'
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setPendingActionMsgId(msgId);
          setShowConfirmModal(true);
        } else {
          const result = executeQuery(data, queryObject);
          let responseContent = `I've analyzed the data for you. Found ${result.length} relevant records.`;
          
          if (result.length === 1) {
            const row = result[0];
            const details = Object.entries(row)
              .map(([key, val]) => `**${key}**: ${val}`)
              .join('\n');
            responseContent = `I found the specific record you were looking for:\n\n${details}`;
          } else if (result.length > 1 && result.length <= 5) {
            responseContent = `I found ${result.length} records matching your request:\n\n` + 
              result.map((row, i) => `${i+1}. ` + Object.entries(row).map(([k, v]) => `${k}: ${v}`).join(', ')).join('\n');
          }

          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: responseContent,
            queryResult: result,
            queryObject: queryObject,
          };
          setMessages((prev) => [...prev, assistantMessage]);
          onQueryResult(result, queryObject);
        }
      } else {
        throw new Error("Could not understand the query.");
      }
    } catch (err: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Sorry, I couldn't process that request. ${err.message}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, data, columns, dataTypes, onQueryResult, fileName]);

  return (
    <div className="flex flex-col h-[600px] border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-950 overflow-hidden shadow-sm">
      <div className="p-4 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center gap-2">
        <Bot className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        <h3 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">DataGPT Agent</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-600 text-center px-8">
            <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-sm">Ask me anything about your dataset.</p>
            <p className="text-xs mt-2 italic">"What are the top 5 products by revenue?"</p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[85%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-zinc-900 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`p-3 rounded-2xl text-sm ${
                  msg.role === 'user' 
                    ? 'bg-zinc-900 text-white rounded-tr-none' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-tl-none border border-zinc-200 dark:border-zinc-700'
                }`}>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                  {msg.status === 'pending' && msg.pendingAction && (
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        onClick={() => {
                          setPendingActionMsgId(msg.id);
                          setShowConfirmModal(true);
                        }}
                        className="px-3 py-1.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-xs font-bold hover:opacity-90 transition-opacity"
                      >
                        Review Changes
                      </button>
                    </div>
                  )}
                  {msg.queryResult && (
                    <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-700 flex gap-2">
                      <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider opacity-60">
                        <Table className="w-3 h-3" />
                        {msg.queryResult.length} rows
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
              <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
            </div>
            <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 text-sm italic">
              Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question about your data..."
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && pendingActionMsgId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-zinc-200 dark:border-zinc-800"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Confirm Modification</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Please review the changes below.</p>
                  </div>
                  <button 
                    onClick={() => handleCancelAction(pendingActionMsgId)}
                    className="ml-auto p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-400 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 border border-zinc-100 dark:border-zinc-900 mb-6">
                  <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Action Summary</div>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>
                      {messages.find(m => m.id === pendingActionMsgId)?.content || ''}
                    </ReactMarkdown>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleConfirmAction(pendingActionMsgId)}
                    className="flex-1 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-bold hover:opacity-90 transition-opacity"
                  >
                    Confirm & Apply
                  </button>
                  <button
                    onClick={() => handleCancelAction(pendingActionMsgId)}
                    className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
