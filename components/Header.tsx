
import React, { useRef, useState, useEffect } from 'react';
import { JobType } from '../types';
import { USER_MANUAL_DOC, SYSTEM_INSTRUCTIONS_DOC, CODE_OVERVIEW_DOC, CHANGES_DOC } from '../constants/constants';

interface Props {
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  onRunJob: (job: JobType) => void;
  hasSelection: boolean;
  onOpenDocs: (title: string, content: string) => void;
  onToggleConsole: () => void;
  onToggleReference: () => void;
  onMarkdownAction: (action: 'download' | 'print' | 'combine' | 'docx') => void;
  onSelectApiKey: () => void;
  hasPersonalData?: boolean;
  runningJobTypes: JobType[];
}

const Header: React.FC<Props> = ({ 
  onUpload, 
  onClear, 
  onRunJob, 
  hasSelection, 
  onOpenDocs, 
  onToggleConsole, 
  onToggleReference, 
  onMarkdownAction,
  onSelectApiKey,
  hasPersonalData,
  runningJobTypes
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = (name: string) => {
    setActiveMenu(activeMenu === name ? null : name);
  };

  const handleAction = (action: () => void) => {
    action();
    setActiveMenu(null);
  };

  const menuItemClass = "w-full text-left px-4 py-2 hover:bg-violet-100 text-gray-800 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between transition-colors";

  return (
    <header className="bg-[#15131d] text-gray-200 h-16 flex items-center px-6 shadow-xl z-50 shrink-0 border-b-2 border-[#2d2a3b]" ref={menuRef}>
      {/* K-Cat Logo */}
      <div className="mr-8 flex items-center gap-4">
        <svg width="44" height="44" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="text-violet-500 fill-current">
          <rect x="20" y="10" width="15" height="80" rx="5" />
          <path d="M35 50 L80 10 L90 25 L50 50 Z" />
          <path d="M35 50 L70 80 Q90 100 95 70" fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" />
          <path d="M20 10 L10 0 L35 0 L25 10 Z" /> 
        </svg>
        <div className="flex flex-col">
            <h1 className="font-black text-2xl tracking-tighter text-violet-100 leading-none">Character Maker</h1>
            <span className="text-[9px] font-black text-violet-500 uppercase tracking-widest mt-0.5">Katje B.V. • Systems</span>
        </div>
      </div>

      {/* Menus */}
      <div className="flex items-center space-x-2 h-full">
        {/* File Menu */}
        <div className="relative h-full flex items-center">
          <button className={`px-4 py-2 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${activeMenu === 'file' ? 'bg-[#2d2a3b] text-violet-400' : 'hover:bg-[#2d2a3b] hover:text-white'}`} onClick={() => toggleMenu('file')}>File</button>
          {activeMenu === 'file' && (
            <div className="absolute top-14 left-0 bg-white shadow-2xl rounded-xl py-2 w-56 border-2 border-gray-200 z-[60] overflow-hidden">
              <button className={menuItemClass} onClick={() => handleAction(() => fileInputRef.current?.click())}>Upload Image...</button>
              <div className="border-t border-gray-100 my-1"></div>
              <button className={`${menuItemClass} text-red-600 hover:bg-red-50`} onClick={() => handleAction(onClear)}>Clear Environment</button>
            </div>
          )}
        </div>

        {/* Action Menu */}
        <div className="relative h-full flex items-center">
          <button className={`px-4 py-2 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${activeMenu === 'action' ? 'bg-[#2d2a3b] text-violet-400' : 'hover:bg-[#2d2a3b] hover:text-white'} ${!hasSelection ? 'opacity-30 cursor-not-allowed' : ''}`} onClick={() => hasSelection && toggleMenu('action')} disabled={!hasSelection}>Action</button>
          {activeMenu === 'action' && (
            <div className="absolute top-14 left-0 bg-white shadow-2xl rounded-xl py-2 w-72 border-2 border-gray-200 z-[60] overflow-hidden">
              {Object.values(JobType).map((job) => {
                 const isPersonal = job === JobType.PERSONAL;
                 const isNameDiscovery = job === JobType.NAME_DISCOVERY;
                 const isRunning = runningJobTypes.includes(job);
                 const isDisabled = (!isPersonal && !isNameDiscovery && !hasPersonalData) || isRunning;
                 return (
                  <button key={job} className={menuItemClass} onClick={() => handleAction(() => onRunJob(job))} disabled={isDisabled}>
                    <span>{job} {(!isPersonal && !isNameDiscovery && !hasPersonalData && !isRunning) && "🔒"}</span>
                    {isRunning && <span className="text-[9px] text-blue-600 font-black bg-blue-100 px-2 py-0.5 rounded-full animate-pulse">BUSY</span>}
                  </button>
                 );
              })}
            </div>
          )}
        </div>

        {/* Markdown Menu */}
        <div className="relative h-full flex items-center">
          <button className={`px-4 py-2 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${activeMenu === 'markdown' ? 'bg-[#2d2a3b] text-violet-400' : 'hover:bg-[#2d2a3b] hover:text-white'} ${!hasSelection ? 'opacity-30 cursor-not-allowed' : ''}`} onClick={() => hasSelection && toggleMenu('markdown')} disabled={!hasSelection}>Export</button>
          {activeMenu === 'markdown' && (
             <div className="absolute top-14 left-0 bg-white shadow-2xl rounded-xl py-2 w-64 border-2 border-gray-200 z-[60] overflow-hidden">
               <button className={menuItemClass} onClick={() => handleAction(() => onMarkdownAction('download'))}>Download Active Tab (.md)</button>
               <button className={menuItemClass} onClick={() => handleAction(() => onMarkdownAction('print'))}>Print Active Tab</button>
               <div className="border-t border-gray-100 my-1"></div>
               <button className={menuItemClass} onClick={() => handleAction(() => onMarkdownAction('combine'))}>Combine Full Dossier (.md)</button>
               <button className={menuItemClass} onClick={() => handleAction(() => onMarkdownAction('docx'))}>Export as MS Word (.docx)</button>
             </div>
          )}
        </div>

        {/* Settings Menu */}
        <div className="relative h-full flex items-center">
          <button className={`px-4 py-2 rounded-lg font-black uppercase text-xs tracking-widest transition-all ${activeMenu === 'settings' ? 'bg-[#2d2a3b] text-violet-400' : 'hover:bg-[#2d2a3b] hover:text-white'}`} onClick={() => toggleMenu('settings')}>System</button>
          {activeMenu === 'settings' && (
             <div className="absolute top-14 left-0 bg-white shadow-2xl rounded-xl py-2 w-56 border-2 border-gray-200 z-[60] overflow-hidden">
               <button className={menuItemClass} onClick={() => handleAction(onToggleReference)}>Library Reference</button>
               <div className="border-t border-gray-100 my-1"></div>
               <button className={menuItemClass} onClick={() => handleAction(onToggleConsole)}>System Console</button>
               <button className={menuItemClass} onClick={() => handleAction(onSelectApiKey)}>API Configuration</button>
             </div>
          )}
        </div>

        {/* Docs Menu */}
        <div className="relative h-full flex items-center">
          <button className={`px-4 py-2 rounded-lg font-black transition-all ${activeMenu === 'docs' ? 'bg-[#2d2a3b] text-violet-400' : 'hover:bg-[#2d2a3b] hover:text-white'}`} onClick={() => toggleMenu('docs')}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>
          </button>
          {activeMenu === 'docs' && (
             <div className="absolute top-14 right-0 lg:left-0 bg-white shadow-2xl rounded-xl py-2 w-56 border-2 border-gray-200 z-[60] overflow-hidden">
               <button className={menuItemClass} onClick={() => handleAction(() => onOpenDocs('System Instructions', SYSTEM_INSTRUCTIONS_DOC))}>Recreation Guide</button>
               <button className={menuItemClass} onClick={() => handleAction(() => onOpenDocs('User Manual', USER_MANUAL_DOC))}>Operator's Manual</button>
               <div className="border-t border-gray-100 my-1"></div>
               <button className={menuItemClass} onClick={() => handleAction(() => onOpenDocs('Code Overview', CODE_OVERVIEW_DOC))}>Technical Manifest</button>
               <button className={menuItemClass} onClick={() => handleAction(() => onOpenDocs('Changes', CHANGES_DOC))}>Changelog</button>
             </div>
          )}
        </div>
      </div>

      <div className="flex-1"></div>
      
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onUpload} multiple />
    </header>
  );
};

export default Header;
