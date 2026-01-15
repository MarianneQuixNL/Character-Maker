
import React, { useState, useRef, useEffect } from 'react';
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

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setActivePopup(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getJobsByStatus = (status: JobStatus) => {
    return jobs.filter(j => j.status === status);
  };

  const renderPopup = (status: JobStatus) => {
    const statusJobs = getJobsByStatus(status).sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 10);
    const hasJobs = statusJobs.length > 0;

    if (activePopup !== status) return null;

    return (
      <div 
        ref={popupRef}
        className="absolute bottom-10 left-0 mb-2 bg-[#2d2a3b] border border-[#4b455e] rounded shadow-2xl z-[100] min-w-[250px] overflow-hidden flex flex-col"
      >
        <div className="bg-[#1e1b26] px-3 py-2 font-bold text-xs uppercase tracking-wider border-b border-[#4b455e] text-gray-300">
          {status} Jobs (Top 10)
        </div>
        {!hasJobs ? (
          <div className="p-4 text-gray-500 italic text-sm">No jobs in this category.</div>
        ) : (
          <div className="max-h-[300px] overflow-y-auto">
             {statusJobs.map(job => (
               <div key={job.id} className="border-b border-[#4b455e] hover:bg-[#353147] group transition-colors">
                 <div className="px-3 py-2 flex justify-between items-center">
                   <div className="flex flex-col truncate pr-2">
                     <span className="text-sm font-semibold text-gray-200 truncate">{job.type}</span>
                     <span className="text-[10px] text-gray-500">{new Date(job.timestamp).toLocaleTimeString()} {job.priority > 0 && '⚡'}</span>
                   </div>
                 </div>
                 <div className="bg-[#1a1824] flex text-xs divide-x divide-[#4b455e]">
                   <button 
                     onClick={() => { onShowJobDetails(job); setActivePopup(null); }}
                     className="flex-1 py-1 hover:bg-blue-900/50 text-blue-400 font-medium transition-colors"
                   >
                     Show
                   </button>
                   
                   {status === JobStatus.PENDING && (
                     <>
                        <button 
                          onClick={() => onSpeedUpJob(job.characterId, job.id)}
                          className="flex-1 py-1 hover:bg-yellow-900/50 text-yellow-500 font-medium transition-colors"
                        >
                          Speed Up
                        </button>
                        <button 
                          onClick={() => onCancelJob(job.characterId, job.id)}
                          className="flex-1 py-1 hover:bg-red-900/50 text-red-400 font-medium transition-colors"
                        >
                          Cancel
                        </button>
                     </>
                   )}

                   {status === JobStatus.RUNNING && (
                     <div className="flex-1 py-1 text-center text-gray-500 cursor-default">Running...</div>
                   )}

                   {status === JobStatus.SUCCESS && (
                     <button 
                       onClick={() => onDeleteJob(job.characterId, job.id)}
                       className="flex-1 py-1 hover:bg-red-900/50 text-red-400 font-medium transition-colors"
                     >
                       Delete
                     </button>
                   )}

                   {status === JobStatus.ERROR && (
                      <>
                        <button 
                          onClick={() => { onRetryJob(job.characterId, job); setActivePopup(null); }}
                          className="flex-1 py-1 hover:bg-green-900/50 text-green-400 font-medium transition-colors"
                        >
                          Retry
                        </button>
                        <button 
                          onClick={() => onDeleteJob(job.characterId, job.id)}
                          className="flex-1 py-1 hover:bg-red-900/50 text-red-400 font-medium transition-colors"
                        >
                          Delete
                        </button>
                      </>
                   )}
                 </div>
               </div>
             ))}
          </div>
        )}
        
        {/* Footer for Batch Actions */}
        {hasJobs && (
            <div className="bg-[#15131d] border-t border-[#4b455e] p-2 flex gap-2">
                {status === JobStatus.ERROR && (
                     <button 
                        onClick={() => { onRetryAll(JobStatus.ERROR); setActivePopup(null); }}
                        className="flex-1 bg-green-900/50 hover:bg-green-800 text-green-300 text-xs py-1 rounded border border-green-800"
                     >
                        Retry All
                     </button>
                )}
                <button 
                    onClick={() => { onDeleteAll(status); setActivePopup(null); }}
                    className="flex-1 bg-red-900/50 hover:bg-red-800 text-red-300 text-xs py-1 rounded border border-red-800"
                >
                    Delete All
                </button>
            </div>
        )}
      </div>
    );
  };

  const StatusButton = ({ status, color, label }: { status: JobStatus, color: string, label: string }) => {
    const count = getJobsByStatus(status).length;
    return (
      <div className="relative h-full flex items-center">
        <button
          onClick={() => setActivePopup(activePopup === status ? null : status)}
          className={`px-3 py-1 flex items-center gap-2 text-xs font-semibold hover:bg-opacity-80 transition-colors h-full ${color} ${activePopup === status ? 'brightness-110' : ''}`}
        >
          <span>{label}</span>
          <span className="bg-black bg-opacity-20 rounded-full px-2 py-0.5 text-[10px] min-w-[1.5em] text-center">
            {count}
          </span>
        </button>
        {renderPopup(status)}
      </div>
    );
  };

  return (
    <div className="h-8 bg-[#15131d] border-t border-[#2d2a3b] flex items-center select-none shadow-inner z-[90]">
      <StatusButton status={JobStatus.PENDING} color="bg-yellow-600 text-white" label="Pending" />
      <StatusButton status={JobStatus.RUNNING} color="bg-blue-600 text-white" label="Running" />
      <StatusButton status={JobStatus.SUCCESS} color="bg-green-600 text-white" label="Finished" />
      <StatusButton status={JobStatus.ERROR} color="bg-red-600 text-white" label="Failed" />
      <div className="flex-1 text-right px-4 text-xs text-gray-500">
        Job Manager Active
      </div>
    </div>
  );
};

export default StatusBar;
