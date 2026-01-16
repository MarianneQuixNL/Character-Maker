
import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import SidebarLeft from './components/SidebarLeft';
import MainPanel from './components/MainPanel';
import ConsoleDialog from './components/ConsoleDialog';
import JobDialog from './components/JobDialog';
import MarkdownDialog from './components/MarkdownDialog';
import ReferenceDialog from './components/ReferenceDialog';
import ZoomDialog from './components/ZoomDialog';
import NameInputDialog from './components/NameInputDialog';
import StatusBar from './components/StatusBar';
import Spinner from './components/Spinner';
import { useCharacterManager } from './hooks/useCharacterManager';
import { processDroppedItem, processFile } from './utils/image.utils';
import { extractNameFromData, downloadStringAsFile, combineCharacterMarkdown, printMarkdown, renderMarkdown, downloadUrlAsFile } from './utils/markdown.utils';
import { generateCharacterDocx } from './utils/docx.utils';
import { Job, ImageMeta, JobType, CharacterData, JobStatus } from './types';
import { openApiKeySelection } from './services/gemini.service';
import { TABS } from './constants/constants';

const App: React.FC = () => {
  // Character & Job Management Logic
  const { 
    characters, selectedId, setSelectedId, logs, addCharacters, deleteCharacter, 
    clearSession, handleRunJob, deleteJob, repeatJob, speedUpJob, cancelJob, 
    toggleLog, getAllJobs, selectedChar, retryAllJobs, deleteAllJobs, 
    missingNameIds, setManualName, cancelManualName 
  } = useCharacterManager();

  // Dialog & View State
  const [showConsole, setShowConsole] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('personal');
  const [dialogState, setDialogState] = useState({ isOpen: false, title: '', content: '' });
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [activeJobIds, setActiveJobIds] = useState<{ charId: string; jobId: string } | null>(null);

  // Computed State
  const activeJob = useMemo(() => {
    if (!activeJobIds) return null;
    const char = characters.find(c => c.meta.id === activeJobIds.charId);
    return char?.jobs.find(j => j.id === activeJobIds.jobId) || null;
  }, [characters, activeJobIds]);

  const runningJobTypes = useMemo(() => {
    if (!selectedChar) return [];
    return selectedChar.jobs
      .filter(j => j.status === JobStatus.RUNNING || j.status === JobStatus.PENDING)
      .map(j => j.type);
  }, [selectedChar]);

  const hasPersonalData = !!selectedChar?.data.personal;
  const isNamePending = selectedChar?.meta.isNamePending;
  const activeMissingNameId = missingNameIds.length > 0 ? missingNameIds[0] : null;
  const characterNeedsName = activeMissingNameId ? characters.find(c => c.meta.id === activeMissingNameId) : null;

  // Event Handlers
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const metas: ImageMeta[] = [];
      const results = await Promise.allSettled(Array.from(e.target.files).map(f => processFile(f as File, 'upload')));
      results.forEach(res => res.status === 'fulfilled' && metas.push((res as PromiseFulfilledResult<ImageMeta>).value));
      if (metas.length > 0) addCharacters(metas);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const newMetas: ImageMeta[] = [];
    if (e.dataTransfer.files?.length > 0) {
      const results = await Promise.allSettled(Array.from(e.dataTransfer.files).map(f => processFile(f as File, 'file-drop')));
      results.forEach(res => res.status === 'fulfilled' && newMetas.push((res as PromiseFulfilledResult<ImageMeta>).value));
    } else if (e.dataTransfer.items) {
      for (const item of Array.from(e.dataTransfer.items) as DataTransferItem[]) {
        try { const meta = await processDroppedItem(item); if (meta) newMetas.push(meta); } catch (e) {}
      }
    }
    if (newMetas.length > 0) addCharacters(newMetas);
  };

  const handleMarkdownAction = async (action: 'download' | 'print' | 'combine' | 'docx') => {
    if (!selectedChar) return;
    const { first, last, full } = extractNameFromData(selectedChar.data, selectedChar.meta.name);
    
    if (action === 'combine') {
      const combined = combineCharacterMarkdown(selectedChar.data, full, selectedChar.meta.dataUrl);
      downloadStringAsFile(combined, `${first}_${last}_Master_Dossier.md`);
      return;
    }
    
    if (action === 'docx') { 
      const docBlob = await generateCharacterDocx(selectedChar.data, full, selectedChar.meta.dataUrl);
      downloadUrlAsFile(URL.createObjectURL(docBlob), `${first}_${last}_Official_Record.docx`);
      return; 
    }
    
    const content = selectedChar.data[activeTab as keyof CharacterData];
    if (!content) return;
    
    let str = typeof content === 'string' ? content : `# Profile Archive: ${full}\n\n` + (content as any[]).map(img => `## ${img.description}\n![${img.description}](${img.url})\n\n`).join('---\n');
    
    if (action === 'download') downloadStringAsFile(str, `${first}_${last}_${activeTab}.md`);
    else if (action === 'print') printMarkdown(renderMarkdown(str));
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--app-bg)] text-[var(--text-main)]">
      <Header 
        onUpload={handleUpload} 
        onClear={clearSession} 
        onRunJob={handleRunJob} 
        hasSelection={!!selectedChar} 
        onOpenDocs={(t, c) => setDialogState({ isOpen: true, title: t, content: c })} 
        onToggleConsole={() => setShowConsole(true)} 
        onToggleReference={() => setShowReference(true)} 
        onMarkdownAction={handleMarkdownAction} 
        onSelectApiKey={openApiKeySelection} 
        hasPersonalData={hasPersonalData} 
        runningJobTypes={runningJobTypes} 
      />
      
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Character Navigator */}
        <SidebarLeft 
            characters={characters} 
            selectedId={selectedId} 
            onSelect={setSelectedId} 
            onDelete={deleteCharacter} 
            onDeleteJob={deleteJob} 
            onRepeatJob={repeatJob} 
            onShowJobDetails={(j) => setActiveJobIds({ charId: j.characterId, jobId: j.id })} 
            onZoom={setZoomImage} 
        />
        
        {/* Center: Main Application Workspace */}
        <MainPanel 
            character={selectedChar} 
            onDrop={handleDrop} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            onRunJob={handleRunJob} 
            onZoom={setZoomImage} 
        />
        
        {/* Right Sidebar: Active Record Status */}
        <div className="w-[20vw] min-w-[280px] bg-[#2d2a3b] border-l-2 border-[#4b455e] p-6 overflow-y-auto hidden lg:flex flex-col gap-8 text-gray-200">
           <div>
             <h3 className="text-[10px] font-black text-violet-500 uppercase tracking-widest mb-4 border-b border-[#4b455e] pb-1">Current Record</h3>
             {selectedChar ? (
               <div className="space-y-4">
                 {!isNamePending && (
                    <div className="p-4 bg-[#1e1b26] border-2 border-[#4b455e] rounded-xl shadow-inner">
                        <span className="text-[9px] text-gray-500 uppercase font-black tracking-widest block mb-2">Character Alias</span>
                        <span className="text-2xl font-black text-violet-100 block truncate leading-tight tracking-tighter" title={selectedChar.meta.name}>
                            {selectedChar.meta.name}
                        </span>
                    </div>
                 )}
                 <div className="flex flex-col gap-2 text-sm font-bold">
                    <p className="flex justify-between items-center text-gray-400">Status: <span className={selectedChar.meta.hasError ? "text-red-500" : "text-green-500"}>{selectedChar.meta.hasError ? 'CORRUPT' : selectedChar.isProcessing ? 'SCANNING...' : 'STABLE'}</span></p>
                    {isNamePending && <p className="text-[10px] text-yellow-500 font-black animate-pulse tracking-widest uppercase">Initializing Core Identity...</p>}
                 </div>
               </div>
             ) : <p className="text-gray-500 font-black uppercase text-xs tracking-widest mt-10 text-center opacity-30">No Active Profile</p>}

             <h3 className="text-[10px] font-black text-violet-500 uppercase tracking-widest mt-12 mb-4 border-b border-[#4b455e] pb-1">Asset Completeness</h3>
             {selectedChar ? (
               <div className="space-y-3">
                 {TABS.map(tab => { 
                    const data = selectedChar.data[tab.id as keyof CharacterData]; 
                    const exists = Array.isArray(data) ? data.length > 0 : !!data;
                    return (
                        <div key={tab.id} className="flex justify-between items-center text-xs font-bold">
                            <span className="text-gray-400">{tab.label}</span>
                            <span className={exists ? "text-green-500" : "text-gray-600"}>{exists ? 'READY' : 'PENDING'}</span>
                        </div>
                    );
                 })}
               </div>
             ) : <div className="text-gray-500 italic opacity-20 text-center text-xs mt-10 tracking-widest font-black uppercase">System Idle</div>}
           </div>
        </div>
      </div>

      {/* Persistent Status Bar with Job Manager */}
      <StatusBar 
        jobs={getAllJobs()} 
        onShowJobDetails={(j) => setActiveJobIds({ charId: j.characterId, jobId: j.id })} 
        onCancelJob={cancelJob} 
        onDeleteJob={deleteJob} 
        onSpeedUpJob={speedUpJob} 
        onRetryJob={repeatJob} 
        onRetryAll={retryAllJobs} 
        onDeleteAll={deleteAllJobs} 
      />

      {/* Overlay Components */}
      <ConsoleDialog logs={logs} toggleExpand={toggleLog} onClose={() => setShowConsole(false)} isOpen={showConsole} />
      <ReferenceDialog isOpen={showReference} onClose={() => setShowReference(false)} />
      <MarkdownDialog isOpen={dialogState.isOpen} title={dialogState.title} content={dialogState.content} onClose={() => setDialogState(prev => ({ ...prev, isOpen: false }))} />
      <JobDialog job={activeJob} onClose={() => setActiveJobIds(null)} onZoom={setZoomImage} />
      <ZoomDialog isOpen={!!zoomImage} imageUrl={zoomImage} onClose={() => setZoomImage(null)} />
      
      {characterNeedsName && (
        <NameInputDialog 
            isOpen={true} 
            originalName={characterNeedsName.meta.name} 
            onConfirm={(name) => setManualName(activeMissingNameId!, name)} 
            onCancel={() => cancelManualName(activeMissingNameId!)} 
        />
      )}
    </div>
  );
};

export default App;
