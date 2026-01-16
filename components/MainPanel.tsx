
import React, { useState } from 'react';
import { CharacterState, JobType, JobStatus, CharacterData } from '../types';
import { TABS } from '../constants/constants';
import { renderMarkdown, downloadStringAsFile } from '../utils/markdown.utils';
import Spinner from './Spinner';
import DataTreeView from './DataTreeView';
import CopyButton from './CopyButton';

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
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    onDrop(e);
  };

  const isJobRunning = (char: CharacterState, type: JobType) => {
    return char.jobs.some(j => j.type === type && (j.status === JobStatus.RUNNING || j.status === JobStatus.PENDING));
  };

  const renderEmptyState = (label: string, onRun: () => void) => (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <p className="mb-4 text-lg font-bold uppercase tracking-widest opacity-40">Profile Section: {label}</p>
        <button 
            onClick={onRun}
            className="w-20 h-20 rounded-full bg-[#2d2a3b] border-4 border-[#4b455e] hover:border-violet-500 text-violet-500 hover:text-white hover:scale-110 transition-all flex items-center justify-center text-5xl font-black shadow-2xl group"
            title={`Initialize ${label}`}
        >
            <span className="group-hover:rotate-90 transition-transform">+</span>
        </button>
    </div>
  );

  const renderTabContent = (key: keyof CharacterData) => {
    if (!character) return null;
    const raw = character.data[key];
    const isPersonalDataMissing = !character.data.personal;
    
    if (!raw || (Array.isArray(raw) && raw.length === 0)) {
        if (key !== 'personal' && isPersonalDataMissing) {
             return (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 uppercase tracking-[0.3em] font-black opacity-30">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                     </svg>
                     <span>Establish Core Data First</span>
                 </div>
             );
        }
        return renderEmptyState(TAB_JOB_MAP[key].replace(' Generation', '').replace(' Image', ''), () => onRunJob(TAB_JOB_MAP[key]));
    }
    
    if ((key === 'videoUrl' || key === 'actionVideoUrl') && typeof raw === 'string') {
        return (
            <div className="flex items-center justify-center h-full p-8 bg-black">
                <video src={raw} controls autoPlay loop className="max-h-full max-w-full rounded-2xl shadow-[0_0_50px_rgba(139,92,246,0.3)] border-2 border-[#4b455e]" />
            </div>
        );
    }

    if (key === 'photorealism' && typeof raw === 'string') {
        return (
            <div className="flex items-center justify-center h-full p-8 bg-[#1e1b26] relative group">
                <img src={raw} alt="Photorealism" className="max-h-full max-w-full object-contain rounded-2xl shadow-2xl border-2 border-[#4b455e]" />
                <button 
                    onClick={() => onZoom(raw)}
                    className="absolute bottom-12 right-12 bg-black/80 hover:bg-violet-600 text-white p-4 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-2xl border-2 border-white/20 hover:scale-110 active:scale-95"
                    title="Zoom Asset"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                </button>
            </div>
        );
    }

    if (key === 'jsonProfile' && typeof raw === 'string') {
        return (
             <div className="h-full flex flex-col p-8 bg-[#1e1b26] overflow-hidden">
                 <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xs font-black text-violet-500 uppercase tracking-widest">Master Data Schema</h3>
                     <div className="flex gap-2">
                        <CopyButton text={raw} />
                        <button 
                            onClick={() => downloadStringAsFile(raw, `${character.meta.name}_Schema.json`, 'application/json')}
                            className="bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg font-bold text-[10px] uppercase tracking-widest shadow-lg"
                        >
                            Export JSON
                        </button>
                     </div>
                 </div>
                 <div className="flex-1 overflow-hidden">
                    <DataTreeView data={raw} format="json" />
                 </div>
             </div>
        );
    }

    if (key === 'actionImages' && Array.isArray(raw)) {
        const sortedImages = [...raw].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        return (
            <div className="p-8 h-full overflow-auto bg-[#1e1b26]">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {sortedImages.map((img, idx) => (
                        <div key={idx} className="bg-[#2d2a3b] rounded-2xl border-2 border-[#4b455e] overflow-hidden shadow-2xl hover:border-violet-500 transition-all group flex flex-col">
                            <div className="aspect-[4/3] w-full bg-black overflow-hidden relative">
                                <img src={img.url} alt={img.description} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                     <button 
                                        onClick={() => onZoom(img.url)}
                                        className="bg-violet-600 hover:bg-violet-500 text-white p-3 rounded-full shadow-2xl border-2 border-white/20"
                                        title="Zoom"
                                     >
                                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                                        </svg>
                                     </button>
                                </div>
                            </div>
                            <div className="p-4 bg-[#15131d]">
                                <p className="text-xs text-gray-200 font-bold truncate mb-1 uppercase tracking-tight">{img.description}</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-gray-500 font-mono">{new Date(img.timestamp).toLocaleTimeString()}</span>
                                    <CopyButton text={img.url} className="!p-1" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (typeof raw === 'string') {
        const html = renderMarkdown(raw);
        return (
            <div className="h-full flex flex-col bg-[#1e1b26] relative">
                <div className="absolute top-4 right-8 z-10 flex gap-2">
                    <CopyButton text={raw} />
                </div>
                <div className="p-12 overflow-auto h-full markdown-body shadow-inner" dangerouslySetInnerHTML={{ __html: html }} />
            </div>
        );
    }

    return null;
  };

  return (
    <div 
      className={`flex-1 flex flex-col overflow-hidden relative transition-all duration-300 ${
        isDragging ? 'bg-violet-900/20 ring-4 ring-inset ring-violet-500 shadow-[inset_0_0_100px_rgba(139,92,246,0.3)]' : 'bg-[#1e1b26]'
      }`}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="text-5xl font-black text-violet-400 uppercase tracking-[0.5em] drop-shadow-2xl animate-pulse">
            Asset Drop
          </div>
        </div>
      )}

      {character ? (
        <>
          <div className="flex border-b-2 border-[#4b455e] bg-[#2d2a3b] overflow-x-auto shrink-0 scrollbar-hide">
            {TABS.map((tab) => {
              const dataKey = tab.id as keyof CharacterData;
              const hasData = Array.isArray(character.data[dataKey]) 
                ? (character.data[dataKey] as any[]).length > 0
                : !!character.data[dataKey];
                
              const jobType = TAB_JOB_MAP[tab.id];
              const isRunning = isJobRunning(character, jobType);
              const isPersonal = tab.id === 'personal';
              const hasPersonalData = !!character.data.personal;
              const canRun = isPersonal || hasPersonalData;
              const showPlus = !hasData && !isRunning && canRun;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-8 py-5 font-black uppercase text-[10px] tracking-[0.2em] focus:outline-none transition-all flex items-center whitespace-nowrap gap-3 border-r border-[#4b455e] border-b-4 ${
                    activeTab === tab.id
                      ? 'bg-[#1e1b26] border-b-violet-500 text-violet-400'
                      : 'text-gray-500 hover:text-gray-300 hover:bg-[#353147] border-b-transparent'
                  }`}
                >
                  {isRunning && <Spinner size="24" color="violet" />}
                  {showPlus && (
                    <span 
                      className="w-5 h-5 flex items-center justify-center bg-violet-600 text-white rounded-full text-xs font-black shadow-lg hover:scale-125 transition-transform cursor-pointer"
                      title="Initiate Synthesis"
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

          <div className="flex-1 overflow-hidden relative bg-[#1e1b26]">
            {renderTabContent(activeTab as keyof CharacterData)}
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
          <div className="p-10 rounded-full bg-[#2d2a3b] border-4 border-dashed border-[#4b455e] mb-8 animate-pulse">
            <svg className="w-24 h-24 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <span className="text-xl font-black uppercase tracking-[0.5em] opacity-40">Ready for Import</span>
        </div>
      )}
    </div>
  );
};

export default MainPanel;
