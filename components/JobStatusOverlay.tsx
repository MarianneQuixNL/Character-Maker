import React, { useState, useRef, useEffect } from 'react';
import { Job, JobStatus } from '../types';

interface Props {
  jobs: Job[];
  onDeleteJob: (jobId: string) => void;
  onRepeatJob: (job: Job) => void;
  onShowDetails: (job: Job) => void;
}

const JobStatusOverlay: React.FC<Props> = ({ jobs, onDeleteJob, onRepeatJob, onShowDetails }) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusColor = (status: JobStatus) => {
    switch (status) {
      case JobStatus.PENDING: return 'bg-yellow-400 border-yellow-600 text-yellow-900';
      case JobStatus.RUNNING: return 'bg-blue-400 border-blue-600 text-blue-900 animate-pulse';
      case JobStatus.SUCCESS: return 'bg-green-500 border-green-700 text-white';
      case JobStatus.ERROR: return 'bg-red-500 border-red-700 text-white';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: JobStatus) => {
    switch (status) {
        case JobStatus.PENDING: return '⏳';
        case JobStatus.RUNNING: return '⚙️';
        case JobStatus.SUCCESS: return '✓';
        case JobStatus.ERROR: return '⚠';
    }
  };

  return (
    <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-1 pointer-events-none">
      {jobs.map((job) => (
        <div key={job.id} className="relative pointer-events-auto">
          <button
            onClick={() => setOpenMenuId(openMenuId === job.id ? null : job.id)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 shadow-md hover:scale-110 transition-transform ${getStatusColor(job.status)}`}
            title={`${job.type}: ${job.status}`}
          >
            {getStatusIcon(job.status)}
          </button>

          {openMenuId === job.id && (
            <div 
                ref={menuRef}
                className="absolute top-full left-0 mt-1 w-32 bg-white border border-gray-300 rounded shadow-xl z-50 text-gray-800 text-xs overflow-hidden flex flex-col"
            >
              <div className="bg-gray-100 px-2 py-1 font-semibold border-b border-gray-200 truncate">
                  {job.type}
              </div>
              <button 
                className="text-left px-2 py-2 hover:bg-blue-50"
                onClick={() => { onShowDetails(job); setOpenMenuId(null); }}
              >
                Show Details
              </button>
              {(job.status === JobStatus.SUCCESS || job.status === JobStatus.ERROR) && (
                <button 
                  className="text-left px-2 py-2 hover:bg-green-50"
                  onClick={() => { onRepeatJob(job); setOpenMenuId(null); }}
                >
                  Repeat Job
                </button>
              )}
              <button 
                className="text-left px-2 py-2 hover:bg-red-50 text-red-600"
                onClick={() => { onDeleteJob(job.id); setOpenMenuId(null); }}
              >
                Delete Job
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default JobStatusOverlay;