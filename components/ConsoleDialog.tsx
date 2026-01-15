import React, { useState } from 'react';
import { LogEntry } from '../types';
import { exportLogsToMarkdown } from '../utils/markdown.utils';

interface Props {
  logs: LogEntry[];
  toggleExpand: (id: string) => void;
  onClose: () => void;
  isOpen: boolean;
}

const ConsoleDialog: React.FC<Props> = ({ logs, toggleExpand, onClose, isOpen }) => {
  const [activeTab, setActiveTab] = useState('All');

  if (!isOpen) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getFilteredLogs = () => {
    if (activeTab === 'All') return logs;
    // Simple simulation of "API Services" filter.
    // In a real app with multiple services, we would check the log 'source' property.
    return logs;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="bg-gray-900 w-[95vw] h-[95vh] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-green-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-green-800 select-none shrink-0">
          <div className="flex items-center gap-4">
             <button 
              onClick={onClose}
              className="bg-green-700 hover:bg-green-600 text-white px-4 py-1 rounded shadow-sm text-sm font-semibold"
            >
              OK
            </button>
             <h2 className="text-xl font-bold text-green-500 font-mono">SYSTEM CONSOLE LOG</h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
                onClick={() => exportLogsToMarkdown(logs)}
                className="text-xs bg-green-800 hover:bg-green-700 text-white px-3 py-1 rounded border border-green-600"
            >
                Download Markdown
            </button>
            <button onClick={onClose} className="text-red-500 hover:text-red-400 font-bold text-2xl ml-2">✕</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-800 border-b border-green-900 shrink-0">
            {['All', 'Gemini AI', 'Image Service', 'System'].map(tab => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-xs font-mono border-r border-green-900 transition-colors ${
                        activeTab === tab 
                        ? 'bg-green-900 text-green-300' 
                        : 'text-gray-400 hover:text-green-400 hover:bg-gray-700'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-4 bg-black">
            {getFilteredLogs().length === 0 && (
                <div className="text-gray-500 italic p-4">No interaction logs available for this section.</div>
            )}
            {getFilteredLogs().map((log) => (
            <div key={log.id} className="border border-green-800 rounded bg-gray-900/50">
                <div 
                className="flex items-center justify-between p-3 cursor-pointer hover:bg-gray-800 transition-colors"
                onClick={() => toggleExpand(log.id)}
                >
                <div className="flex flex-col">
                    <span className="text-gray-500 text-[10px]">{new Date(log.timestamp).toLocaleString()}</span>
                    <span className="font-bold text-green-400 text-sm mt-1">{log.title} {log.responseRaw?.includes('Error') && <span className="text-red-500 ml-2">(ERROR)</span>}</span>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(`Request:\n${log.requestRaw}\n\nResponse:\n${log.responseRaw || 'Pending...'}`);
                    }}
                    className="px-3 py-1 border border-green-700 rounded text-green-500 hover:bg-green-900 text-xs flex items-center gap-1"
                    >
                    <span>📋</span> Copy
                    </button>
                    <span className="text-green-500 font-bold text-lg w-6 text-center">{log.isExpanded ? '−' : '+'}</span>
                </div>
                </div>
                
                {log.isExpanded && (
                <div className="p-4 border-t border-green-800 bg-black/80 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="overflow-hidden flex flex-col">
                        <div className="text-green-600 font-bold mb-2 uppercase tracking-wider border-b border-green-900 pb-1">Request Data</div>
                        <div className="flex-1 overflow-auto bg-gray-900 p-2 rounded border border-gray-800 max-h-[300px]">
                            <pre className="whitespace-pre-wrap break-all text-gray-300">
                                {log.requestRaw.length > 2000 ? log.requestRaw.substring(0, 2000) + '... [Truncated for Display]' : log.requestRaw}
                            </pre>
                        </div>
                    </div>
                    <div className="overflow-hidden flex flex-col">
                        <div className="text-blue-500 font-bold mb-2 uppercase tracking-wider border-b border-blue-900 pb-1">Response Data</div>
                        <div className="flex-1 overflow-auto bg-gray-900 p-2 rounded border border-gray-800 max-h-[300px]">
                            <pre className="whitespace-pre-wrap break-all text-gray-300">
                              {log.responseRaw || <span className="text-gray-500 italic animate-pulse">Waiting for response...</span>}
                            </pre>
                        </div>
                    </div>
                </div>
                )}
            </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ConsoleDialog;