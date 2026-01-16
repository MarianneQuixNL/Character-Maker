
import React, { useState } from 'react';
import { Job, JobStatus, JobType } from '../types';
import { renderMarkdown, downloadStringAsFile } from '../utils/markdown.utils';
import { analyzeErrorService } from '../services/gemini.service';
import DialogBase from './DialogBase';
import CopyButton from './CopyButton';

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

  const handleDownload = () => {
    let content = `# Internal Technical Report: ${job.type}\n\n`;
    content += `**Execution ID:** ${job.id}\n`;
    content += `**Result Status:** ${job.status}\n`;
    content += `**Timestamp:** ${job.timestamp}\n\n`;
    content += `## Operator Intent\n\`\`\`\n${job.prompt}\n\`\`\`\n\n`;
    content += `## Technical Result\n${job.result || '(No valid output recorded)'}\n\n`;
    if (job.status === JobStatus.ERROR) {
      content += `## Error Diagnostics\n${job.error}\n\n`;
      if (analysisResult) content += `### Remediation Analysis\n${analysisResult}\n\n`;
    }
    content += `## Raw Request Manifest\n\`\`\`\n${job.requestRaw}\n\`\`\`\n\n## Raw Response Packet\n\`\`\`\n${job.responseRaw}\n\`\`\`\n`;
    downloadStringAsFile(content, `Record_${job.type.replace(/\s+/g, '')}_${Date.now()}.md`);
  };

  const handleAnalyzeError = async () => {
    setIsAnalyzing(true);
    try { setAnalysisResult(await analyzeErrorService(job)); } catch(e) {}
    setIsAnalyzing(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'prompts':
        return (
          <div className="h-full flex flex-col gap-6 p-8 overflow-auto bg-[#1e1b26]">
             <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-gray-500 uppercase text-[10px] font-black tracking-widest">
                    <span>System Directives</span>
                    <CopyButton text={job.systemInstruction} />
                </div>
                <pre className="bg-[#2d2a3b] border-2 border-[#4b455e] p-6 rounded-xl text-xs font-mono whitespace-pre-wrap text-gray-300 shadow-inner">{job.systemInstruction || "None Provided"}</pre>
             </div>
             <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-gray-500 uppercase text-[10px] font-black tracking-widest">
                    <span>Operator Prompt</span>
                    <CopyButton text={job.prompt} />
                </div>
                <pre className="bg-[#2d2a3b] border-2 border-[#4b455e] p-6 rounded-xl text-xs font-mono whitespace-pre-wrap text-gray-300 shadow-inner">{job.prompt}</pre>
             </div>
          </div>
        );
      case 'result':
        if (job.type === JobType.VIDEO && job.result) return <div className="flex items-center justify-center h-full bg-black"><video src={job.result} controls className="max-h-full max-w-full" /></div>;
        if ((job.type === JobType.PHOTO_REALISM || job.type === JobType.ACTION) && job.result?.startsWith('data:image')) {
            return (
                <div className="flex items-center justify-center h-full bg-[#1e1b26] p-8 relative group">
                    <img src={job.result} alt="Processing Result" className="max-h-full max-w-full object-contain shadow-2xl border-2 border-[#4b455e] rounded-xl" />
                    {onZoom && <button onClick={() => onZoom(job.result!)} className="absolute bottom-12 right-12 bg-black/80 hover:bg-violet-600 text-white p-4 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-2xl border-2 border-white/20 hover:scale-110 active:scale-95"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" /></svg></button>}
                </div>
            );
        }
        let res = job.result; try { if (res && (res.startsWith('{') || res.startsWith('['))) res = JSON.stringify(JSON.parse(res), null, 4); } catch(e) {}
        return (
            <div className="h-full flex flex-col p-10 overflow-hidden bg-[#1e1b26]">
                 <div className="flex justify-end mb-2">
                    <CopyButton text={job.result || ''} />
                 </div>
                 <div className="flex-1 overflow-auto border-4 border-[#4b455e] rounded-2xl bg-white shadow-2xl p-10">
                    {job.result && (job.result.startsWith('{') || job.result.startsWith('[')) ? <pre className="text-sm font-mono text-green-800 whitespace-pre-wrap leading-relaxed">{res}</pre> : <div className="markdown-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(job.result || '*No valid output recorded.*') }} />}
                 </div>
            </div>
        );
      case 'error':
        return (
            <div className="h-full flex flex-col p-8 gap-6 overflow-auto bg-[#1e1b26]">
                 <div className="bg-[#2d2a3b] border-2 border-red-900/40 p-8 rounded-2xl shadow-xl">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-red-500 font-black uppercase text-[10px] tracking-widest">Diagnostics Trace</h3>
                        <CopyButton text={job.error || ''} />
                     </div>
                     <pre className="whitespace-pre-wrap text-sm text-red-200 font-mono bg-red-950/20 p-6 rounded-xl border border-red-900/30">{job.error}</pre>
                 </div>
                 <div className="bg-[#2d2a3b] border-2 border-violet-900/40 p-8 rounded-2xl shadow-xl flex flex-col gap-6">
                     <div className="flex justify-between items-center">
                        <h3 className="text-violet-400 font-black uppercase text-[10px] tracking-widest">Katje Expert Remediation</h3>
                        <button onClick={handleAnalyzeError} disabled={isAnalyzing} className={`px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs text-white shadow-lg transition-all border-b-4 ${isAnalyzing ? 'bg-gray-700 border-gray-900 cursor-not-allowed' : 'bg-violet-600 border-violet-800 hover:bg-violet-500 hover:-translate-y-1 active:translate-y-0 active:border-b-0'}`}>{isAnalyzing ? 'Consulting...' : 'Initiate AI Analysis'}</button>
                     </div>
                     {analysisResult && (
                        <div className="relative">
                            <div className="absolute top-4 right-4"><CopyButton text={analysisResult} /></div>
                            <div className="bg-white p-8 rounded-xl border-2 border-gray-300 text-gray-900 markdown-body shadow-inner" dangerouslySetInnerHTML={{ __html: renderMarkdown(analysisResult) }} />
                        </div>
                     )}
                 </div>
            </div>
        );
      case 'requests':
      case 'responses':
        const isReq = activeTab === 'requests';
        const raw = isReq ? job.requestRaw : job.responseRaw;
        return (
             <div className={`h-full flex flex-col p-8 overflow-hidden bg-[#0a0a0c] font-mono text-[11px] ${isReq ? 'text-green-500' : 'text-blue-500'}`}>
                 <div className="flex justify-end mb-4"><CopyButton text={raw || ''} /></div>
                 <pre className={`flex-1 overflow-auto whitespace-pre-wrap break-all p-8 border-2 rounded-2xl bg-black/50 shadow-inner ${isReq ? 'border-green-900/30' : 'border-blue-900/30'}`}>{raw || "Data Terminal Idle..."}</pre>
             </div>
        );
      default: return null;
    }
  };

  return (
    <DialogBase isOpen={true} onClose={onClose} title={`Technical Record: ${job.type}`}>
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex bg-[#15131d] border-b-2 border-[#4b455e] overflow-x-auto shrink-0 px-4 scrollbar-hide">
                {[
                    { id: 'result', label: 'Processing Output' },
                    { id: 'prompts', label: 'Instruction Specs' },
                    { id: 'error', label: 'Diagnostic Terminal', hidden: job.status !== JobStatus.ERROR },
                    { id: 'requests', label: 'Raw Request' },
                    { id: 'responses', label: 'Raw Response' }
                ].filter(t => !t.hidden).map((tab) => (
                    <button 
                        key={tab.id} 
                        onClick={() => setActiveTab(tab.id as any)} 
                        className={`px-8 py-5 font-black uppercase text-[10px] tracking-[0.2em] focus:outline-none transition-all whitespace-nowrap border-b-4 ${activeTab === tab.id ? 'border-violet-600 text-violet-400 bg-[#1e1b26]' : 'border-transparent text-gray-600 hover:text-gray-400 hover:bg-[#1a1824]'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            <div className="flex-1 overflow-hidden relative">
                {renderContent()}
            </div>
            <div className="px-8 py-4 bg-[#15131d] border-t-2 border-[#4b455e] flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <span className={`text-[10px] px-4 py-1.5 rounded-full font-black uppercase tracking-widest text-white shadow-sm ${job.status === JobStatus.SUCCESS ? 'bg-green-600' : job.status === JobStatus.ERROR ? 'bg-red-600' : 'bg-blue-600 animate-pulse'}`}>Phase: {job.status}</span>
                    <span className="text-[10px] text-gray-600 font-mono">NODE_ID: {job.id.toUpperCase()}</span>
                </div>
                <button onClick={handleDownload} className="text-[10px] font-black uppercase tracking-widest text-violet-400 hover:text-violet-300 border-2 border-violet-900/50 px-6 py-2 rounded-xl bg-violet-950/20 transition-all hover:bg-violet-900/30 shadow-lg">Archive Technical Record</button>
            </div>
        </div>
    </DialogBase>
  );
};

export default JobDialog;
