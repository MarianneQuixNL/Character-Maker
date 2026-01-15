
import React, { useState } from 'react';
import { CharacterState, JobType, JobStatus, CharacterData } from '../types';
import { TABS } from '../constants/constants';
import { renderMarkdown } from '../utils/markdown.utils';
import Spinner from './Spinner';

interface Props {
  character: CharacterState | null;
  onDrop: (e: React.DragEvent) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRunJob: (jobType: JobType) => void;
  onZoom: (url: string) => void;
}

const TAB_JOB_MAP: Record<string, JobType> = {
  'personal': JobType.PERSONAL,
  'clothing': JobType.CLOTHING,
  'background': JobType.BACKGROUND,
  'shortStory': JobType.SHORT_STORY,
  'gurps': JobType.GURPS,
  'dnd': JobType.DND,
  'videoUrl': JobType.VIDEO,
  'actionVideoUrl': JobType.ACTION_VIDEO,
  'photorealism': JobType.PHOTO_REALISM,
  'actionImages': JobType.ACTION,
  'jsonProfile': JobType.SCHEMA_MAPPING
};

const MainPanel: React.FC<Props> = ({ character, onDrop, activeTab, setActiveTab, onRunJob, onZoom }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    onDrop(e);
  };

  const isJobRunning = (char: CharacterState, type: JobType) => {
    return char.jobs.some(j => j.type === type && (j.status === JobStatus.RUNNING || j.status === JobStatus.PENDING));
  };

  const renderEmptyState = (label: string, onRun: () => void) => (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <p className="mb-4 text-lg">No {label} generated yet.</p>
        <button 
            onClick={onRun}
            className="w-16 h-16 rounded-full bg-[#2d2a3b] border-2 border-[#4b455e] hover:border-green-500 text-green-500 hover:text-green-400 hover:scale-110 transition-all flex items-center justify-center text-3xl font-bold shadow-lg"
            title={`Generate ${label}`}
        >
            +
        </button>
    </div>
  );

  const renderTabContent = (key: keyof CharacterData) => {
    if (!character) return null;
    const raw = character.data[key];
    const isPersonalDataMissing = !character.data.personal;
    
    // Check missing data
    if (!raw || (Array.isArray(raw) && raw.length === 0)) {
        if (key !== 'personal' && isPersonalDataMissing) {
             return (
                 <div className="text-gray-400 italic p-8 text-center mt-10">
                     <p className="mb-2">Content Locked.</p>
                     <p className="text-sm text-yellow-500">Please generate <strong>Personal Data</strong> first.</p>
                 </div>
             );
        }
        return renderEmptyState(TAB_JOB_MAP[key].replace(' Generation', '').replace(' Image', ''), () => onRunJob(TAB_JOB_MAP[key]));
    }
    
    // Media Renderers
    if ((key === 'videoUrl' || key === 'actionVideoUrl') && typeof raw === 'string') {
        return (
            <div className="flex items-center justify-center h-full p-4 bg-black">
                <video src={raw} controls autoPlay loop className="max-h-full max-w-full rounded shadow-2xl border border-[#4b455e]" />
            </div>
        );
    }

    if (key === 'photorealism' && typeof raw === 'string') {
        return (
            <div className="flex items-center justify-center h-full p-4 bg-[#1e1b26] relative group">
                <img src={raw} alt="Photorealism" className="max-h-full max-w-full object-contain rounded shadow-2xl border border-[#4b455e]" />
                <button 
                    onClick={() => onZoom(raw)}
                    className="absolute bottom-6 right-6 bg-black/70 hover:bg-violet-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg border border-gray-600"
                    title="Zoom Image"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                    </svg>
                </button>
            </div>
        );
    }

    if (key === 'jsonProfile' && typeof raw === 'string') {
        let displayJson = raw;
        try {
            const obj = JSON.parse(raw);
            displayJson = JSON.stringify(obj, null, 2);
        } catch (e) { /* ignore */ }

        return (
             <div className="h-full p-0 overflow-hidden bg-[#1e1b26]">
                 <pre className="h-full overflow-auto p-4 text-xs font-mono text-green-400 bg-black/50 border-l border-[#4b455e]">{displayJson}</pre>
             </div>
        );
    }

    if (key === 'actionImages' && Array.isArray(raw)) {
        // Sort newest first
        const sortedImages = [...raw].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        return (
            <div className="p-4 h-full overflow-auto bg-[#1e1b26]">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sortedImages.map((img, idx) => (
                        <div key={idx} className="bg-[#2d2a3b] rounded border border-[#4b455e] overflow-hidden shadow-lg hover:border-violet-500 transition-colors group">
                            <div className="aspect-[4/3] w-full bg-black overflow-hidden relative">
                                <img src={img.url} alt={img.description} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                
                                {/* Overlay Controls */}
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
                                     <button 
                                        onClick={() => onZoom(img.url)}
                                        className="bg-black/70 hover:bg-violet-600 text-white p-2 rounded-full shadow border border-gray-500"
                                        title="Zoom"
                                     >
                                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                                        </svg>
                                     </button>
                                     <a 
                                        href={img.url} 
                                        download={`Action_${img.description.replace(/\s+/g, '_')}.png`}
                                        className="bg-white text-black px-3 py-1 rounded font-bold text-xs shadow hover:bg-gray-200 flex items-center h-8"
                                     >
                                        Download
                                     </a>
                                </div>
                            </div>
                            <div className="p-3">
                                <p className="text-xs text-gray-300 font-medium truncate" title={img.description}>{img.description}</p>
                                <p className="text-[10px] text-gray-500 mt-1">{new Date(img.timestamp).toLocaleTimeString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Floating Add Button for more actions */}
                <div className="fixed bottom-12 right-12 z-40">
                    <button 
                        onClick={() => onRunJob(JobType.ACTION)}
                        className="w-14 h-14 rounded-full bg-violet-600 hover:bg-violet-500 text-white shadow-xl flex items-center justify-center text-2xl font-bold border-2 border-violet-400 hover:scale-110 transition-transform"
                        title="Generate More Actions"
                    >
                        +
                    </button>
                </div>
            </div>
        );
    }

    // Standard Markdown Text
    if (typeof raw === 'string') {
        const html = renderMarkdown(raw);
        // Using markdown-body class to enforce white background styling defined in index.html
        return <div className="p-6 overflow-auto h-full markdown-body" dangerouslySetInnerHTML={{ __html: html }} />;
    }

    return null;
  };

  return (
    <div 
      className={`flex-1 flex flex-col overflow-hidden relative transition-colors duration-200 ${
        isDragging ? 'bg-blue-900 border-4 border-dashed border-blue-400' : 'bg-[#1e1b26]'
      }`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none bg-black bg-opacity-75">
          <div className="text-4xl font-bold text-blue-400 animate-pulse">
            Drop Images Here
          </div>
        </div>
      )}

      {character ? (
        <>
          {/* Tabs Header */}
          <div className="flex border-b border-[#4b455e] bg-[#2d2a3b] overflow-x-auto">
            {TABS.map((tab) => {
              const dataKey = tab.id as keyof CharacterData;
              const hasData = Array.isArray(character.data[dataKey]) 
                ? (character.data[dataKey] as any[]).length > 0
                : !!character.data[dataKey];
                
              const jobType = TAB_JOB_MAP[tab.id];
              const isRunning = isJobRunning(character, jobType);
              
              // Logic to enforce Personal Data first
              const isPersonal = tab.id === 'personal';
              const hasPersonalData = !!character.data.personal;
              const canRun = isPersonal || hasPersonalData;
              
              const showPlus = !hasData && !isRunning && canRun;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-3 font-medium text-sm focus:outline-none transition-colors flex items-center whitespace-nowrap gap-2 ${
                    activeTab === tab.id
                      ? 'bg-[#1e1b26] border-b-2 border-violet-500 text-violet-300'
                      : 'text-gray-400 hover:text-white hover:bg-[#353147]'
                  }`}
                >
                  {isRunning && <Spinner size="24" color="violet" />}
                  {showPlus && (
                    <span 
                      className="text-green-500 font-bold mr-1 text-lg hover:text-green-400 hover:scale-110 transition-transform cursor-pointer"
                      title="Generate content for this tab"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab(tab.id);
                        onRunJob(jobType);
                      }}
                    >
                      +
                    </span>
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 overflow-auto bg-[#1e1b26] relative p-0">
            {renderTabContent(activeTab as keyof CharacterData)}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
          <svg className="w-24 h-24 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          <span className="text-xl font-light">Drop an image to start</span>
        </div>
      )}
    </div>
  );
};

export default MainPanel;
