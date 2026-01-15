
import React, { useState } from 'react';
import { Job, JobStatus, JobType } from '../types';
import { renderMarkdown, downloadStringAsFile } from '../utils/markdown.utils';
import { analyzeErrorService } from '../services/gemini.service';

interface Props {
  job: Job | null;
  onClose: () => void;
  onZoom?: (url: string) => void;
}

const JobDialog: React.FC<Props> = ({ job, onClose, onZoom }) => {
  const [activeTab, setActiveTab] = useState<'result' | 'prompts' | 'error' | 'requests' | 'responses'>('result');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!job) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleDownload = () => {
    let content = `# Job Report: ${job.type}\n\n`;
    content += `**Status:** ${job.status}\n`;
    content += `**Timestamp:** ${job.timestamp}\n\n`;
    
    content += `## Prompt\n\`\`\`\n${job.prompt}\n\`\`\`\n\n`;
    content += `## System Instructions\n\`\`\`\n${job.systemInstruction}\n\`\`\`\n\n`;
    
    content += `## Result\n${job.result || '(No result)'}\n\n`;
    
    if (job.status === JobStatus.ERROR) {
      content += `## Error\n${job.error}\n\n`;
      if (analysisResult) content += `### Analysis\n${analysisResult}\n\n`;
    }

    content += `## Request Raw\n\`\`\`\n${job.requestRaw}\n\`\`\`\n\n`;
    content += `## Response Raw\n\`\`\`\n${job.responseRaw}\n\`\`\`\n\n`;

    downloadStringAsFile(content, `Job_${job.type.replace(/\s+/g, '')}_${new Date().getTime()}.md`);
  };

  const handleAnalyzeError = async () => {
    setIsAnalyzing(true);
    const result = await analyzeErrorService(job);
    setAnalysisResult(result);
    setIsAnalyzing(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'prompts':
        return (
          <div className="h-full flex flex-col gap-4 p-4 overflow-auto bg-[#2d2a3b]">
             <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-gray-200">
                    <h3 className="font-bold">System Instructions</h3>
                    <button onClick={() => copyToClipboard(job.systemInstruction)} className="text-xs bg-[#4b455e] hover:bg-[#5b5570] px-2 py-1 rounded text-white">Copy</button>
                </div>
                <pre className="bg-[#1e1b26] border border-[#4b455e] p-3 rounded text-xs font-mono whitespace-pre-wrap text-gray-300">{job.systemInstruction || "N/A"}</pre>
             </div>
             <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-gray-200">
                    <h3 className="font-bold">User Prompt</h3>
                    <button onClick={() => copyToClipboard(job.prompt)} className="text-xs bg-[#4b455e] hover:bg-[#5b5570] px-2 py-1 rounded text-white">Copy</button>
                </div>
                <pre className="bg-[#1e1b26] border border-[#4b455e] p-3 rounded text-xs font-mono whitespace-pre-wrap text-gray-300">{job.prompt}</pre>
             </div>
          </div>
        );

      case 'result':
        if (job.type === JobType.VIDEO && job.result) {
             return (
                 <div className="flex items-center justify-center h-full bg-black">
                     <video src={job.result} controls className="max-h-full max-w-full" />
                 </div>
             );
        }

        // Handle Photorealism or Action Image Result
        if ((job.type === JobType.PHOTO_REALISM || job.type === JobType.ACTION) && job.result && job.result.startsWith('data:image')) {
            return (
                <div className="flex items-center justify-center h-full bg-[#2d2a3b] p-4 relative group">
                    <img 
                      src={job.result} 
                      alt="Job Result" 
                      className="max-h-full max-w-full object-contain shadow-lg border border-[#4b455e] rounded" 
                    />
                     {onZoom && (
                        <button 
                            onClick={() => onZoom(job.result!)}
                            className="absolute bottom-6 right-6 bg-black/70 hover:bg-violet-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg border border-gray-600"
                            title="Zoom Image"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                            </svg>
                        </button>
                    )}
                </div>
            );
        }
        
        // Basic JSON formatting if result looks like JSON
        let displayResult = job.result;
        let isJson = false;
        if (displayResult && (displayResult.startsWith('{') || displayResult.startsWith('['))) {
             try {
                 const obj = JSON.parse(displayResult);
                 displayResult = JSON.stringify(obj, null, 2);
                 isJson = true;
             } catch(e) { /* ignore */ }
        }

        return (
            <div className="h-full flex flex-col p-4 overflow-hidden bg-[#2d2a3b]">
                 <div className="flex justify-end mb-2">
                     <button onClick={() => copyToClipboard(job.result || '')} className="text-xs bg-violet-600 text-white px-3 py-1 rounded hover:bg-violet-700 font-bold border border-violet-500">Copy Result</button>
                 </div>
                 <div className="flex-1 overflow-auto border border-[#4b455e] rounded bg-white shadow-inner">
                    {/* Explicitly white background for content readability */}
                    <div className="p-4 h-full">
                        {isJson ? (
                            <pre className="text-xs font-mono text-green-700 whitespace-pre-wrap">{displayResult}</pre>
                        ) : (
                            <div className="markdown-body">
                                {job.result ? (
                                    <div dangerouslySetInnerHTML={{ __html: renderMarkdown(job.result) }} />
                                ) : (
                                    <span className="italic text-gray-400">No result available.</span>
                                )}
                            </div>
                        )}
                    </div>
                 </div>
            </div>
        );

      case 'error':
        if (job.status !== JobStatus.ERROR) return <div className="p-8 text-center text-gray-400 bg-[#2d2a3b] h-full">No errors to display.</div>;
        return (
            <div className="h-full flex flex-col p-4 gap-4 overflow-auto bg-[#2d2a3b]">
                 <div className="bg-[#1e1b26] border border-red-900 p-4 rounded shadow-sm">
                     <h3 className="text-red-400 font-bold mb-2">Error Message</h3>
                     <pre className="whitespace-pre-wrap text-sm text-red-200 font-mono bg-red-900/20 p-2 rounded">{job.error}</pre>
                 </div>
                 
                 <div className="bg-[#1e1b26] border border-violet-900 p-4 rounded shadow-sm flex flex-col gap-4">
                     <div className="flex justify-between items-center">
                        <h3 className="text-violet-300 font-bold">AI Analysis</h3>
                        <button 
                            onClick={handleAnalyzeError}
                            disabled={isAnalyzing}
                            className={`px-4 py-2 rounded font-bold text-white shadow transition-colors ${isAnalyzing ? 'bg-gray-600 cursor-not-allowed' : 'bg-violet-600 hover:bg-violet-700'}`}
                        >
                            {isAnalyzing ? 'Analyzing...' : 'Analyze Error'}
                        </button>
                     </div>
                     {analysisResult && (
                         <div className="bg-white p-4 rounded border border-gray-300 text-gray-900 markdown-body">
                             <div dangerouslySetInnerHTML={{ __html: renderMarkdown(analysisResult) }} />
                         </div>
                     )}
                 </div>
            </div>
        );

      case 'requests':
        return (
             <div className="h-full flex flex-col p-4 overflow-hidden bg-[#1e1b26] text-green-400 font-mono text-xs">
                 <div className="flex justify-end mb-2">
                     <button onClick={() => copyToClipboard(job.requestRaw || '')} className="text-xs bg-green-900 border border-green-600 px-2 py-1 rounded hover:bg-green-800">Copy</button>
                 </div>
                 <pre className="flex-1 overflow-auto whitespace-pre-wrap break-all p-2 border border-green-900 rounded bg-black/50">
                    {job.requestRaw || (job.status === JobStatus.PENDING || job.status === JobStatus.RUNNING ? "Waiting for request construction..." : "N/A")}
                 </pre>
             </div>
        );

      case 'responses':
        return (
             <div className="h-full flex flex-col p-4 overflow-hidden bg-[#1e1b26] text-blue-400 font-mono text-xs">
                 <div className="flex justify-end mb-2">
                     <button onClick={() => copyToClipboard(job.responseRaw || '')} className="text-xs bg-blue-900 border border-blue-600 px-2 py-1 rounded hover:bg-blue-800">Copy</button>
                 </div>
                 <pre className="flex-1 overflow-auto whitespace-pre-wrap break-all p-2 border border-blue-900 rounded bg-black/50">
                    {job.responseRaw || (job.status === JobStatus.PENDING || job.status === JobStatus.RUNNING ? "Waiting for response..." : "N/A")}
                 </pre>
             </div>
        );
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
      <div className="bg-[#1e1b26] w-[95vw] h-[95vh] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-[#4b455e]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#15131d] border-b border-[#4b455e] shrink-0 text-white">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold truncate max-w-md text-violet-100">{job.type}</h2>
            <span className={`text-xs px-2 py-1 rounded font-bold uppercase text-white shadow-sm ${
                job.status === JobStatus.SUCCESS ? 'bg-green-600' : 
                job.status === JobStatus.ERROR ? 'bg-red-600' : 
                job.status === JobStatus.RUNNING ? 'bg-blue-600 animate-pulse' : 'bg-yellow-600'
            }`}>
                {job.status}
            </span>
            <button 
              onClick={onClose}
              className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-1 rounded shadow-sm text-sm font-semibold ml-4 border border-violet-500"
            >
              OK
            </button>
            <button 
              onClick={handleDownload}
              className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded shadow-sm text-sm font-semibold border border-gray-600"
            >
              Download
            </button>
          </div>
          <button onClick={onClose} className="text-red-400 hover:text-red-300 font-bold text-2xl">✕</button>
        </div>

        {/* Tabs */}
        <div className="flex bg-[#2d2a3b] border-b border-[#4b455e] overflow-x-auto shrink-0">
            {[
                { id: 'prompts', label: 'Prompts' },
                { id: 'result', label: 'Result' },
                { id: 'error', label: 'Error', hidden: job.status !== JobStatus.ERROR },
                { id: 'requests', label: 'Requests' },
                { id: 'responses', label: 'Responses' }
            ].filter(t => !t.hidden).map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-6 py-3 font-medium text-sm focus:outline-none transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                            ? 'bg-[#1e1b26] border-b-2 border-violet-500 text-violet-300'
                            : 'text-gray-400 hover:text-white hover:bg-[#353147]'
                    }`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative">
            {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default JobDialog;
