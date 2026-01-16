
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Job, JobStatus } from '../types';

interface Props {
  jobs: Job[];
  onShowJobDetails: (job: Job) => void;
  onCancelJob: (charId: string, jobId: string) => void;
  onDeleteJob: (charId: string, jobId: string) => void;
  onSpeedUpJob: (charId: string, jobId: string) => void;
  onRetryJob: (charId: string, job: Job) => void;
  onRetryAll: (status: JobStatus) => void;
  onDeleteAll: (status: JobStatus) => void;
}

const StatusBar: React.FC<Props> = ({ 
  jobs, 
  onShowJobDetails, 
  onCancelJob, 
  onDeleteJob, 
  onSpeedUpJob, 
  onRetryJob,
  onRetryAll,
  onDeleteAll
}) => {
  const [activePopup, setActivePopup] = useState<JobStatus | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  
  // Simulated Resource Monitoring
  const [cpu, setCpu] = useState(12);
  const [mem, setMem] = useState(480);

  useEffect(() => {
    const interval = setInterval(() => {
        setCpu(Math.floor(Math.random() * 30) + 5);
        setMem(prev => Math.max(400, Math.min(2500, prev + (Math.random() * 40 - 20))));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setActivePopup(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getJobsByStatus = (status: JobStatus) => jobs.filter(j => j.status === status);

  const renderPopup = (status: JobStatus) => {
    const statusJobs = getJobsByStatus(status).sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 10);
    if (activePopup !== status) return null;

    return (
      <div ref={popupRef} className="absolute bottom-12 left-0 mb-2 bg-[#2d2a3b] border-2 border-[#4b455e] rounded-xl shadow-2xl z-[100] min-w-[320px] overflow-hidden flex flex-col">
        <div className="bg-[#1e1b26] px-4 py-3 font-black text-[10px] uppercase tracking-widest border-b-2 border-[#4b455e] text-violet-400 flex justify-between items-center">
          <span>Processing Queue: {status}</span>
          <span className="text-gray-500 font-mono">Count: {getJobsByStatus(status).length}</span>
        </div>
        
        {statusJobs.length === 0 ? (
          <div className="p-6 text-gray-500 italic text-xs font-bold uppercase tracking-widest text-center opacity-40">Queue Purged</div>
        ) : (
          <div className="max-h-[350px] overflow-y-auto">
             {statusJobs.map(job => (
               <div key={job.id} className="border-b border-[#4b455e] hover:bg-[#353147] transition-all group">
                 <div className="px-4 py-3 flex justify-between items-center">
                   <div className="flex flex-col truncate pr-2">
                     <span className="text-xs font-black text-violet-100 truncate uppercase tracking-tighter">{job.type}</span>
                     <span className="text-[9px] text-gray-500 font-mono mt-0.5">{new Date(job.timestamp).toLocaleTimeString()} {job.priority > 0 && '⚡ PRIORITY_MAX'}</span>
                   </div>
                 </div>
                 <div className="bg-[#1a1824] flex text-[9px] font-black uppercase tracking-widest divide-x divide-[#4b455e]">
                   <button onClick={() => { onShowJobDetails(job); setActivePopup(null); }} className="flex-1 py-2 hover:bg-blue-600/20 text-blue-400">View Record</button>
                   {status === JobStatus.PENDING && (
                     <>
                        <button onClick={() => onSpeedUpJob(job.characterId, job.id)} className="flex-1 py-2 hover:bg-yellow-600/20 text-yellow-500">Accelerate</button>
                        <button onClick={() => onCancelJob(job.characterId, job.id)} className="flex-1 py-2 hover:bg-red-600/20 text-red-500">Purge</button>
                     </>
                   )}
                   {status === JobStatus.ERROR && (
                      <button onClick={() => { onRetryJob(job.characterId, job); setActivePopup(null); }} className="flex-1 py-2 hover:bg-green-600/20 text-green-400">Recalibrate</button>
                   )}
                   {status !== JobStatus.RUNNING && (
                      <button onClick={() => onDeleteJob(job.characterId, job.id)} className="flex-1 py-2 hover:bg-red-600/20 text-red-400">Destroy</button>
                   )}
                 </div>
               </div>
             ))}
          </div>
        )}
        
        {statusJobs.length > 0 && (
            <div className="bg-[#15131d] border-t-2 border-[#4b455e] p-3 flex gap-3">
                {status === JobStatus.ERROR && <button onClick={() => { onRetryAll(JobStatus.ERROR); setActivePopup(null); }} className="flex-1 bg-green-600/20 text-green-400 text-[10px] font-black py-2 rounded-lg border border-green-900 uppercase active:scale-95 transition-all">Retry Failed</button>}
                <button onClick={() => { onDeleteAll(status); setActivePopup(null); }} className="flex-1 bg-red-600/20 text-red-400 text-[10px] font-black py-2 rounded-lg border border-red-900 uppercase active:scale-95 transition-all">Clear Queue</button>
            </div>
        )}
      </div>
    );
  };

  const StatusButton = ({ status, color, label }: { status: JobStatus, color: string, label: string }) => {
    const count = getJobsByStatus(status).length;
    return (
      <div className="relative h-full flex items-center">
        <button onClick={() => setActivePopup(activePopup === status ? null : status)} className={`px-5 py-1 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest hover:bg-opacity-80 transition-all h-full border-r border-[#2d2a3b] ${color} ${activePopup === status ? 'brightness-125' : ''}`}>
          <span>{label}</span>
          <span className="bg-black bg-opacity-30 rounded-full px-2 py-0.5 min-w-[24px] shadow-sm">{count}</span>
        </button>
        {renderPopup(status)}
      </div>
    );
  };

  // 429 Detection: Automatic Pause
  const isPaused = useMemo(() => jobs.some(j => j.status === JobStatus.ERROR && j.error?.includes('429')), [jobs]);

  return (
    <div className="h-10 bg-[#15131d] border-t-2 border-[#2d2a3b] flex items-center select-none shadow-inner z-[90]">
      <StatusButton status={JobStatus.PENDING} color="bg-yellow-700/60 text-yellow-100" label="Waiting" />
      <StatusButton status={JobStatus.RUNNING} color="bg-blue-700/60 text-blue-100" label="Live" />
      <StatusButton status={JobStatus.SUCCESS} color="bg-green-700/60 text-green-100" label="Stable" />
      <StatusButton status={JobStatus.ERROR} color="bg-red-700/60 text-red-100" label="Fault" />
      
      <div className="px-6 flex items-center gap-4">
         {isPaused && (
             <div className="flex items-center gap-2 px-4 py-1 bg-orange-950/50 border border-orange-500 rounded-full text-orange-400 text-[9px] font-black tracking-widest animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.3)]">
                <span>⏸ ENGINE THROTTLED (429)</span>
             </div>
         )}
      </div>

      <div className="flex-1 flex justify-end items-center h-full text-[9px] font-black pr-6 gap-8 text-gray-500 uppercase tracking-widest">
        <div className="flex items-center gap-6">
            <span className="text-violet-500/80 font-black tracking-[0.2em]">Katje B.V. • Character Maker v2.5.0</span>
            <div className="flex gap-4 border-l-2 border-[#2d2a3b] pl-6 font-mono font-bold">
                <span className="flex items-center gap-1.5">CPU <span className="text-green-500/80">{cpu}%</span></span>
                <span className="flex items-center gap-1.5">MEM <span className="text-blue-500/80">{mem.toFixed(0)}MB</span></span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StatusBar;
