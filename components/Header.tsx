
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
  // Markdown Actions
  onMarkdownAction: (action: 'download' | 'print' | 'combine' | 'docx') => void;
  // API Key Selection
  onSelectApiKey: () => void;
  // Personal Data Check
  hasPersonalData?: boolean;
  // Running Jobs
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

  // Menu Item Style
  const menuItemClass = "w-full text-left px-4 py-2 hover:bg-violet-100 text-gray-800 text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between";

  return (
    <header className="bg-[#15131d] text-gray-200 h-14 flex items-center px-4 shadow-lg z-50 shrink-0 border-b border-[#2d2a3b]" ref={menuRef}>
      {/* K-Cat Logo */}
      <div className="mr-6 flex items-center gap-3">
        <svg width="40" height="40" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="text-violet-500 fill-current">
          {/* Main K Spine */}
          <rect x="20" y="10" width="15" height="80" rx="5" />
          {/* K Top Leg (Ear shaped) */}
          <path d="M35 50 L80 10 L90 25 L50 50 Z" />
          {/* K Bottom Leg (Tail shaped) */}
          <path d="M35 50 L70 80 Q90 100 95 70" fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" />
          {/* Cat Ears on top of K spine */}
          <path d="M20 10 L10 0 L35 0 L25 10 Z" /> 
        </svg>
        <h1 className="font-bold text-xl tracking-wide text-violet-100 hidden sm:block">Character Maker</h1>
      </div>

      {/* Menus */}
      <div className="flex items-center space-x-2 h-full">
        
        {/* File Menu */}
        <div className="relative h-full flex items-center">
          <button 
            className={`px-4 py-1.5 rounded transition-colors ${activeMenu === 'file' ? 'bg-[#2d2a3b] text-white' : 'hover:bg-[#2d2a3b] hover:text-white'}`}
            onClick={() => toggleMenu('file')}
          >
            File
          </button>
          {activeMenu === 'file' && (
            <div className="absolute top-12 left-0 bg-white shadow-2xl rounded py-1 w-48 border border-gray-300 z-[60]">
              <button 
                className={menuItemClass}
                onClick={() => handleAction(() => fileInputRef.current?.click())}
              >
                Upload Image...
              </button>
              <div className="border-t border-gray-200 my-1"></div>
              <button 
                className={`${menuItemClass} text-red-600 hover:bg-red-50`}
                onClick={() => handleAction(onClear)}
              >
                Clear Session
              </button>
            </div>
          )}
        </div>

        {/* Action Menu */}
        <div className="relative h-full flex items-center">
          <button 
            className={`px-4 py-1.5 rounded transition-colors ${activeMenu === 'action' ? 'bg-[#2d2a3b] text-white' : 'hover:bg-[#2d2a3b] hover:text-white'} ${!hasSelection ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => hasSelection && toggleMenu('action')}
            disabled={!hasSelection}
          >
            Action
          </button>
          {activeMenu === 'action' && (
            <div className="absolute top-12 left-0 bg-white shadow-2xl rounded py-1 w-72 border border-gray-300 z-[60]">
              {Object.values(JobType).map((job) => {
                 const isPersonal = job === JobType.PERSONAL;
                 const isNameDiscovery = job === JobType.NAME_DISCOVERY;
                 const isRunning = runningJobTypes.includes(job);
                 const isDisabled = (!isPersonal && !isNameDiscovery && !hasPersonalData) || isRunning;
                 
                 let title = "";
                 if (isRunning) title = "Job is currently running...";
                 else if (!isPersonal && !isNameDiscovery && !hasPersonalData) title = "Personal Data required first";

                 return (
                  <button
                    key={job}
                    className={menuItemClass}
                    onClick={() => handleAction(() => onRunJob(job))}
                    disabled={isDisabled}
                    title={title}
                  >
                    <span>Generate {job} {(!isPersonal && !isNameDiscovery && !hasPersonalData && !isRunning) && "🔒"}</span>
                    {isRunning && <span className="text-[10px] text-blue-600 font-bold bg-blue-100 px-1 rounded animate-pulse">BUSY</span>}
                  </button>
                 );
              })}
            </div>
          )}
        </div>

        {/* Markdown Menu */}
        <div className="relative h-full flex items-center">
          <button 
            className={`px-4 py-1.5 rounded transition-colors ${activeMenu === 'markdown' ? 'bg-[#2d2a3b] text-white' : 'hover:bg-[#2d2a3b] hover:text-white'} ${!hasSelection ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => hasSelection && toggleMenu('markdown')}
            disabled={!hasSelection}
          >
            Markdown
          </button>
          {activeMenu === 'markdown' && (
             <div className="absolute top-12 left-0 bg-white shadow-2xl rounded py-1 w-56 border border-gray-300 z-[60]">
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onMarkdownAction('download'))}
             >
               Download Current (.md)
             </button>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onMarkdownAction('print'))}
             >
               Print Current
             </button>
             <div className="border-t border-gray-200 my-1"></div>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onMarkdownAction('combine'))}
             >
               Combine & Download (.md)
             </button>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onMarkdownAction('docx'))}
             >
               Save as Word (.docx)
             </button>
           </div>
          )}
        </div>

        {/* Settings Menu */}
        <div className="relative h-full flex items-center">
          <button 
            className={`px-4 py-1.5 rounded transition-colors ${activeMenu === 'settings' ? 'bg-[#2d2a3b] text-white' : 'hover:bg-[#2d2a3b] hover:text-white'}`}
            onClick={() => toggleMenu('settings')}
          >
            Settings
          </button>
          {activeMenu === 'settings' && (
             <div className="absolute top-12 left-0 bg-white shadow-2xl rounded py-1 w-56 border border-gray-300 z-[60]">
             <button
               className={menuItemClass}
               onClick={() => handleAction(onToggleReference)}
             >
               Reference Data
             </button>
             <div className="border-t border-gray-200 my-1"></div>
             <button
               className={menuItemClass}
               onClick={() => handleAction(onToggleConsole)}
             >
               Console
             </button>
             <button
               className={menuItemClass}
               onClick={() => handleAction(onSelectApiKey)}
             >
               Select API Key
             </button>
           </div>
          )}
        </div>

        {/* Documents Menu */}
        <div className="relative h-full flex items-center">
          <button 
            className={`px-4 py-1.5 rounded transition-colors ${activeMenu === 'docs' ? 'bg-[#2d2a3b] text-white' : 'hover:bg-[#2d2a3b] hover:text-white'}`}
            onClick={() => toggleMenu('docs')}
            title="Documents"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
            </svg>
          </button>
          {activeMenu === 'docs' && (
             <div className="absolute top-12 right-0 bg-white shadow-2xl rounded py-1 w-56 border border-gray-300 z-[60]">
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onOpenDocs('System Instructions', SYSTEM_INSTRUCTIONS_DOC))}
             >
               System Instructions
             </button>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onOpenDocs('User Manual', USER_MANUAL_DOC))}
             >
               User Manual
             </button>
             <div className="border-t border-gray-200 my-1"></div>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onOpenDocs('Code Overview', CODE_OVERVIEW_DOC))}
             >
               Code Overview
             </button>
             <button
               className={menuItemClass}
               onClick={() => handleAction(() => onOpenDocs('Changes', CHANGES_DOC))}
             >
               Changes
             </button>
           </div>
          )}
        </div>

      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={onUpload}
        multiple
      />
    </header>
  );
};

export default Header;
