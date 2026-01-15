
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
import { useCharacterManager } from './hooks/useCharacterManager';
import { processDroppedItem, processFile } from './utils/image.utils';
import { extractNameFromData, downloadStringAsFile, combineCharacterMarkdown, printMarkdown, renderMarkdown, downloadUrlAsFile } from './utils/markdown.utils';
import { generateCharacterDocx } from './utils/docx.utils';
import { Job, ImageMeta, JobType, CharacterData, JobStatus } from './types';
import { openApiKeySelection } from './services/gemini.service';
import { TABS } from './constants/constants';

const App: React.FC = () => {
  const { 
    characters, 
    selectedId, 
    setSelectedId, 
    logs, 
    addCharacters, 
    deleteCharacter, 
    clearSession, 
    handleRunJob,
    deleteJob,
    repeatJob,
    speedUpJob,
    cancelJob,
    toggleLog,
    getAllJobs,
    selectedChar,
    retryAllJobs,
    deleteAllJobs,
    missingNameIds,
    setManualName,
    cancelManualName
  } = useCharacterManager();

  const [showConsole, setShowConsole] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('personal');
  const [dialogState, setDialogState] = useState({ isOpen: false, title: '', content: '' });
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [activeJobIds, setActiveJobIds] = useState<{ charId: string; jobId: string } | null>(null);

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

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      const results = await Promise.allSettled(files.map(f => processFile(f, 'upload')));
      
      const metas: ImageMeta[] = [];
      results.forEach(res => {
        if (res.status === 'fulfilled') {
          metas.push(res.value);
        } else {
          console.error("Upload error:", res.reason);
        }
      });
      
      if (metas.length > 0) addCharacters(metas);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const newMetas: ImageMeta[] = [];

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const fileList: File[] = Array.from(e.dataTransfer.files);
      const results = await Promise.allSettled(fileList.map(f => processFile(f, 'file-drop')));
      results.forEach(res => {
        if (res.status === 'fulfilled') newMetas.push(res.value);
      });
    } else if (e.dataTransfer.items) {
      const items: DataTransferItem[] = Array.from(e.dataTransfer.items);
      for (const item of items) {
        try {
            const meta = await processDroppedItem(item);
            if (meta) newMetas.push(meta);
        } catch (e) {
            console.warn("Skipping dropped item:", e);
        }
      }
    }

    if (newMetas.length > 0) addCharacters(newMetas);
  };

  const handleMarkdownAction = async (action: 'download' | 'print' | 'combine' | 'docx') => {
    if (!selectedChar) return;
    const { first, last, full } = extractNameFromData(selectedChar.data, selectedChar.meta.name);
    
    if (action === 'combine') {
      const combined = combineCharacterMarkdown(selectedChar.data, full, selectedChar.meta.dataUrl);
      downloadStringAsFile(combined, `${first}_${last}.md`);
      return;
    }

    if (action === 'docx') {
       const docBlob = await generateCharacterDocx(selectedChar.data, full, selectedChar.meta.dataUrl);
       const url = URL.createObjectURL(docBlob);
       // Download as .doc as requested
       downloadUrlAsFile(url, `${first}_${last}_Dossier.doc`);
       URL.revokeObjectURL(url);
       return;
    }

    const content = selectedChar.data[activeTab as keyof CharacterData];
    if (!content) return; 

    let stringContent = "";
    if (typeof content === 'string') {
        stringContent = content;
    } else if (Array.isArray(content)) {
        stringContent = `# Action Gallery: ${full}\n\n`;
        content.forEach(img => {
            stringContent += `## ${img.description}\n`;
            stringContent += `![${img.description}](${img.url})\n`;
            stringContent += `*${new Date(img.timestamp).toLocaleString()}*\n\n---\n\n`;
        });
    } else {
        return;
    }

    if (action === 'download') {
      const tabSuffix = activeTab === 'dnd' ? 'DandD' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      downloadStringAsFile(stringContent, `${first}_${last}_${tabSuffix}.md`);
    } else if (action === 'print') {
      const html = renderMarkdown(stringContent);
      printMarkdown(html);
    }
  };

  const openDocs = (title: string, content: string) => {
    setDialogState({ isOpen: true, title, content });
  };

  const handleShowJobDetails = (job: Job) => {
    setActiveJobIds({ charId: job.characterId, jobId: job.id });
  };

  const onRunJobWrapper = (jobType: JobType) => {
    if (isNamePending) {
        alert("Please wait for name identification or provide a name manually.");
        return;
    }

    if (jobType !== JobType.PERSONAL && !hasPersonalData) {
      console.warn("Cannot run job without Personal Data");
      return;
    }
    handleRunJob(jobType);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--app-bg)] text-[var(--text-main)]">
      <Header 
        onUpload={handleUpload} 
        onClear={clearSession} 
        onRunJob={onRunJobWrapper}
        hasSelection={!!selectedChar}
        onOpenDocs={openDocs}
        onToggleConsole={() => setShowConsole(true)}
        onToggleReference={() => setShowReference(true)}
        onMarkdownAction={handleMarkdownAction}
        onSelectApiKey={openApiKeySelection}
        hasPersonalData={hasPersonalData}
        runningJobTypes={runningJobTypes}
      />
      
      <div className="flex flex-1 overflow-hidden relative pb-0">
        <SidebarLeft 
          characters={characters} 
          selectedId={selectedId} 
          onSelect={setSelectedId} 
          onDelete={deleteCharacter} 
          onDeleteJob={deleteJob}
          onRepeatJob={repeatJob}
          onShowJobDetails={handleShowJobDetails}
          onZoom={(url) => setZoomImage(url)}
        />
        
        <MainPanel 
          character={selectedChar} 
          onDrop={handleDrop} 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onRunJob={onRunJobWrapper}
          onZoom={(url) => setZoomImage(url)}
        />
        
        <div className="w-[20vw] min-w-[250px] bg-[#2d2a3b] border-l border-[#4b455e] p-4 overflow-y-auto hidden md:block text-base flex flex-col gap-6 mb-8 text-gray-200">
           <div>
             <h3 className="font-bold text-violet-300 mb-2 border-b border-[#4b455e] pb-1 text-lg">Status</h3>
             <div className="text-gray-300 mb-4">
               {selectedChar ? (
                  <>
                    {!isNamePending && (
                      <div className="mb-3 p-2 bg-[#1e1b26] border border-[#4b455e] rounded shadow-sm">
                        <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Character Name</span>
                        <span className="text-xl font-bold text-violet-100 tracking-wide block truncate" title={selectedChar.meta.name}>{selectedChar.meta.name}</span>
                      </div>
                    )}
                    <p className="mb-1 text-sm">Image Loaded.</p>
                    <p className="text-sm">Status: <span className={selectedChar.meta.hasError ? "text-red-400 font-bold" : "text-green-400"}>{selectedChar.meta.hasError ? 'Error' : selectedChar.isProcessing ? 'Processing...' : 'Ready'}</span></p>
                    {isNamePending && <p className="text-xs text-yellow-400 mt-2 font-bold animate-pulse">Identifying Name...</p>}
                    <p className="text-xs text-gray-400 mt-2">Active Jobs: {selectedChar.jobs.filter(j => j.status === 'RUNNING' || j.status === 'PENDING').length}</p>
                  </>
               ) : (
                  <p>No character selected.</p>
               )}
             </div>

             <h3 className="font-bold text-violet-300 mb-2 border-b border-[#4b455e] pb-1 text-lg">Quick Stats</h3>
             {selectedChar ? (
               <div className="text-gray-300 space-y-2">
                 {TABS.map(tab => {
                   const data = selectedChar.data[tab.id as keyof CharacterData];
                   const hasData = Array.isArray(data) ? data.length > 0 : !!data;
                   return (
                     <div key={tab.id} className="flex justify-between">
                       <span>{tab.label}:</span>
                       <span className={hasData ? "text-green-400 font-bold" : "text-gray-500"}>{hasData ? '✓' : '-'}</span>
                     </div>
                   );
                 })}
               </div>
             ) : (
               <div className="text-gray-500 italic">...</div>
             )}
           </div>

           {selectedChar && selectedChar.data.videoUrl && (
             <div className="mt-4">
               <h3 className="font-bold text-violet-300 mb-2 border-b border-[#4b455e] pb-1 text-lg">Video Preview</h3>
               <div className="bg-black rounded overflow-hidden shadow-lg border border-[#4b455e]">
                 <video 
                   src={selectedChar.data.videoUrl} 
                   controls 
                   autoPlay 
                   loop 
                   className="w-full h-auto"
                 />
               </div>
             </div>
           )}
        </div>
      </div>

      <StatusBar 
        jobs={getAllJobs()} 
        onShowJobDetails={handleShowJobDetails}
        onCancelJob={cancelJob}
        onDeleteJob={deleteJob}
        onSpeedUpJob={speedUpJob}
        onRetryJob={repeatJob}
        onRetryAll={retryAllJobs}
        onDeleteAll={deleteAllJobs}
      />

      <ConsoleDialog 
        logs={logs} 
        toggleExpand={toggleLog}
        onClose={() => setShowConsole(false)}
        isOpen={showConsole}
      />

      <ReferenceDialog 
        isOpen={showReference} 
        onClose={() => setShowReference(false)} 
      />

      <MarkdownDialog 
        isOpen={dialogState.isOpen} 
        title={dialogState.title} 
        content={dialogState.content} 
        onClose={() => setDialogState(prev => ({ ...prev, isOpen: false }))} 
      />

      <JobDialog 
        job={activeJob} 
        onClose={() => setActiveJobIds(null)} 
        onZoom={(url) => setZoomImage(url)}
      />

      <ZoomDialog 
        isOpen={!!zoomImage}
        imageUrl={zoomImage}
        onClose={() => setZoomImage(null)}
      />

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
