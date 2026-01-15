
import React from 'react';
import { CharacterState, Job } from '../types';
import Spinner from './Spinner';
import JobStatusOverlay from './JobStatusOverlay';

interface Props {
  characters: CharacterState[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  // Job Actions
  onDeleteJob: (charId: string, jobId: string) => void;
  onRepeatJob: (charId: string, job: Job) => void;
  onShowJobDetails: (job: Job) => void;
  onZoom: (url: string) => void;
}

const SidebarLeft: React.FC<Props> = ({ 
    characters, 
    selectedId, 
    onSelect, 
    onDelete, 
    onDeleteJob,
    onRepeatJob,
    onShowJobDetails,
    onZoom
}) => {
  return (
    <div className="w-[20vw] min-w-[300px] bg-[#23202e] border-r border-[#4b455e] flex flex-col h-full overflow-y-auto">
      <div className="p-2 space-y-4">
        {characters.map((char) => (
          <div 
            key={char.meta.id}
            className={`relative flex flex-col p-2 rounded border-2 transition-all cursor-pointer ${
              selectedId === char.meta.id 
              ? 'border-violet-500 bg-[#353147] shadow-lg' 
              : 'border-[#4b455e] bg-[#2d2a3b] hover:border-gray-500'
            }`}
            onClick={() => onSelect(char.meta.id)}
          >
            {/* Header: Name + Delete */}
            <div className="flex justify-between items-center mb-2 px-1">
              <div className="flex flex-col truncate w-32">
                  <span className={`font-semibold text-sm truncate text-gray-200 ${char.meta.isNamePending ? 'opacity-50' : ''}`} title={char.meta.name}>
                    {char.meta.name}
                  </span>
                  {char.meta.isNamePending && (
                      <span className="text-[10px] text-yellow-400 font-bold animate-pulse">Identifying Name...</span>
                  )}
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(char.meta.id); }}
                className="text-xs bg-red-900/50 text-red-400 px-2 py-1 rounded hover:bg-red-900 border border-red-800"
              >
                Delete
              </button>
            </div>

            {/* Image Container */}
            <div className="relative w-full h-[400px] bg-black rounded flex items-center justify-center overflow-hidden border border-[#4b455e] group/image">
               <img 
                 src={char.meta.dataUrl} 
                 alt={char.meta.name}
                 className="max-h-full max-w-full object-contain"
               />

               {/* Zoom Button */}
               <button 
                 onClick={(e) => { e.stopPropagation(); onZoom(char.meta.dataUrl); }}
                 className="absolute bottom-2 left-2 bg-black/60 hover:bg-violet-600 text-white p-1.5 rounded opacity-0 group-hover/image:opacity-100 transition-opacity z-20"
                 title="Zoom Image"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                 </svg>
               </button>
               
               {/* Job Status Icons Overlay */}
               <JobStatusOverlay 
                 jobs={char.jobs} 
                 onDeleteJob={(jobId) => onDeleteJob(char.meta.id, jobId)}
                 onRepeatJob={(job) => onRepeatJob(char.meta.id, job)}
                 onShowDetails={onShowJobDetails}
               />
               
               {/* Loading Spinner */}
               {char.isProcessing && (
                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <Spinner size="100" color="rainbow" />
                 </div>
               )}

               {/* Error Overlay (General) */}
               {char.meta.hasError && (
                 <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <line x1="0" y1="0" x2="100" y2="100" stroke="red" strokeWidth="5" />
                    <line x1="100" y1="0" x2="0" y2="100" stroke="red" strokeWidth="5" />
                 </svg>
               )}

               {/* Info Icon / Tooltip Group */}
               <div className="absolute top-2 right-2 group pointer-events-auto">
                 <div className="bg-black bg-opacity-50 text-white rounded-full w-6 h-6 flex items-center justify-center cursor-help">
                   i
                 </div>
                 <div className="hidden group-hover:block absolute top-7 right-0 bg-black text-white text-xs p-2 rounded w-48 z-10 shadow-lg border border-gray-700">
                    <p><strong>File:</strong> {char.meta.name}</p>
                    <p><strong>Size:</strong> {(char.meta.fileSize / 1024).toFixed(1)} KB</p>
                    <p><strong>Dims:</strong> {char.meta.width}x{char.meta.height}</p>
                    <p><strong>Palette:</strong> {char.meta.colorPalette}</p>
                    <p><strong>Source:</strong> {char.meta.sourceType}</p>
                 </div>
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SidebarLeft;
