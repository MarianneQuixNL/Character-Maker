
import { useState, useCallback, useEffect, useRef } from 'react';
import { CharacterState, ImageMeta, JobType, LogEntry, Job, JobStatus } from '../types';
import { runJobService, ensureApiKey, identifyCharacterName } from '../services/gemini.service';
import { generateId } from '../utils/image.utils';
import { extractNameFromData, downloadUrlAsFile, downloadStringAsFile } from '../utils/markdown.utils';
import { ACTION_SCENARIOS, ACTION_SETTINGS, PROMPTS } from '../constants/prompts.constants';

const MAX_CONCURRENT_JOBS = 5;

export const useCharacterManager = () => {
  const [characters, setCharacters] = useState<CharacterState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [missingNameIds, setMissingNameIds] = useState<string[]>([]);

  useEffect(() => {
    const processQueue = () => {
      let runningCount = 0;
      let allPendingJobs: Job[] = [];

      characters.forEach(char => {
        char.jobs.forEach(job => {
          if (job.status === JobStatus.RUNNING) runningCount++;
          if (job.status === JobStatus.PENDING) allPendingJobs.push(job);
        });
      });

      if (runningCount >= MAX_CONCURRENT_JOBS || allPendingJobs.length === 0) return;

      allPendingJobs.sort((a, b) => {
        if (a.priority !== b.priority) return b.priority - a.priority;
        return a.timestamp.localeCompare(b.timestamp);
      });

      const slots = MAX_CONCURRENT_JOBS - runningCount;
      const jobsToStart = allPendingJobs.slice(0, slots);

      jobsToStart.forEach(job => {
        startJob(job.characterId, job);
      });
    };

    const interval = setInterval(processQueue, 1000);
    return () => clearInterval(interval);
  }, [characters]);

  const createLogEntry = useCallback((id: string, title: string, req: string) => {
    setLogs(prev => [...prev, {
      id,
      timestamp: new Date().toISOString(),
      title,
      requestRaw: req,
      responseRaw: '', 
      isExpanded: false
    }]);
  }, []);

  const updateLogEntry = useCallback((id: string, res: string) => {
    setLogs(prev => prev.map(log => 
      log.id === id ? { ...log, responseRaw: res } : log
    ));
  }, []);

  const toggleLog = useCallback((id: string) => {
    setLogs(prev => prev.map(log => 
      log.id === id ? { ...log, isExpanded: !log.isExpanded } : log
    ));
  }, []);

  const startJob = (charId: string, job: Job) => {
    const char = characters.find(c => c.meta.id === charId);
    if (!char) return;

    setCharacters(prev => prev.map(c => {
      if (c.meta.id !== charId) return c;
      return {
        ...c,
        isProcessing: true,
        jobs: c.jobs.map(j => j.id === job.id ? { ...j, status: JobStatus.RUNNING } : j)
      };
    }));

    if (job.type === JobType.NAME_DISCOVERY) {
        const logId = generateId();
        identifyCharacterName(char.meta.dataUrl, char.meta.name, (req) => createLogEntry(logId, 'Name Discovery', req))
        .then(res => {
            updateLogEntry(logId, res.responseRaw || 'No response');
            setCharacters(prev => prev.map(c => {
                if (c.meta.id !== charId) return c;
                
                // Prioritize AI result
                const aiDetectedName = res.name || null;

                if (aiDetectedName) {
                    return {
                        ...c,
                        meta: { ...c.meta, name: aiDetectedName, isNamePending: false },
                        jobs: c.jobs.filter(j => j.id !== job.id),
                        isProcessing: c.jobs.length > 1
                    };
                } else {
                    // AI failed. Check if filename looks like a real name using existing util
                    const { full: filenameGuess } = extractNameFromData(c.data, c.meta.name);
                    
                    // Heuristic: If it doesn't look like a generic machine-generated filename, trust it.
                    const isGeneric = /^(image|photo|img|picture|unnamed|character|dsc|screenshot|scan)/i.test(filenameGuess);
                    
                    if (!isGeneric && filenameGuess.length > 2) {
                         return {
                            ...c,
                            meta: { ...c.meta, name: filenameGuess, isNamePending: false },
                            jobs: c.jobs.filter(j => j.id !== job.id),
                            isProcessing: c.jobs.length > 1
                        };
                    }

                    // Truly anonymous: trigger manual dialog
                    setMissingNameIds(prevM => prevM.includes(charId) ? prevM : [...prevM, charId]);
                    return {
                        ...c,
                        meta: { ...c.meta, isNamePending: true },
                        jobs: c.jobs.map(j => j.id === job.id ? { ...j, status: JobStatus.ERROR, error: "AI could not verify name from image; source filename appears generic." } : j),
                        isProcessing: false
                    };
                }
            }));
        });
        return;
    }

    const { first, last, full: extractedName } = extractNameFromData(char.data, char.meta.name);
    const baseFilename = `${first}_${last}`;
    
    let textContext = '';
    if (job.type === JobType.SCHEMA_MAPPING) {
        textContext += `--- PERSONAL DATA ---\n${char.data.personal || 'N/A'}\n\n`;
        textContext += `--- CLOTHING ---\n${char.data.clothing || 'N/A'}\n\n`;
        textContext += `--- BACKGROUND ---\n${char.data.background || 'N/A'}\n\n`;
    }

    const context = {
      name: extractedName,
      personalData: char.data.personal,
      clothing: char.data.clothing,
      background: char.data.background,
      shortStory: char.data.shortStory,
      actionPrompt: job.prompt,
      textContext
    };

    const logId = generateId();

    runJobService(
      job.type, 
      char.meta.dataUrl, 
      char.meta.name,
      context,
      (requestRaw) => createLogEntry(logId, `${job.type} - ${char.meta.name}`, requestRaw)
    ).then((result) => {
        if (result.requestRaw) { 
           updateLogEntry(logId, result.responseRaw || result.error || 'No response data.');
        }

        setCharacters(prev => prev.map(c => {
          if (c.meta.id !== charId) return c;
          let newMeta = { ...c.meta };
          const updatedJobs = c.jobs.map(j => {
            if (j.id === job.id) {
              return { ...j, ...result, status: result.status || JobStatus.ERROR } as Job;
            }
            return j;
          });
          const stillProcessing = updatedJobs.some(j => j.status === JobStatus.RUNNING || j.status === JobStatus.PENDING);
          return { ...c, meta: newMeta, jobs: updatedJobs, isProcessing: stillProcessing };
        }));

        if (result.status === JobStatus.SUCCESS && result.result) {
          if (job.type === JobType.VIDEO || job.type === JobType.ACTION_VIDEO) {
            const suffix = job.type === JobType.VIDEO ? 'Turntable' : 'Action';
            downloadUrlAsFile(result.result, `${baseFilename}_Video_${suffix}.mp4`);
            updateCharacterData(charId, job.type, result.result);
          } else if (job.type === JobType.PHOTO_REALISM) {
            updateCharacterData(charId, job.type, result.result);
          } else if (job.type === JobType.ACTION) {
            const safeDesc = (job.actionDescription || 'Scene').replace(/\s+/g, '_');
            const filename = `${baseFilename}_Action_${safeDesc}.png`;
            downloadUrlAsFile(result.result, filename);
            updateCharacterData(charId, job.type, result.result, job.actionDescription);
          } else if (job.type === JobType.SCHEMA_MAPPING) {
            const jsonFilename = `${baseFilename}_Profile.json`;
            downloadStringAsFile(result.result, jsonFilename, 'application/json');
            updateCharacterData(charId, job.type, result.result);
          } else {
            updateCharacterData(charId, job.type, result.result);
          }
        }
    });
  };

  const updateCharacterData = (charId: string, jobType: JobType, result: string, extra?: string) => {
    setCharacters(prev => prev.map(c => {
      if (c.meta.id !== charId) return c;
      const newData = { ...c.data };
      switch (jobType) {
        case JobType.PERSONAL: newData.personal = result; break;
        case JobType.CLOTHING: newData.clothing = result; break;
        case JobType.BACKGROUND: newData.background = result; break;
        case JobType.SHORT_STORY: newData.shortStory = result; break;
        case JobType.GURPS: newData.gurps = result; break;
        case JobType.DND: newData.dnd = result; break;
        case JobType.VIDEO: newData.videoUrl = result; break;
        case JobType.ACTION_VIDEO: newData.actionVideoUrl = result; break;
        case JobType.PHOTO_REALISM: newData.photorealism = result; break;
        case JobType.SCHEMA_MAPPING: newData.jsonProfile = result; break;
        case JobType.ACTION: 
          const newImage = { 
            url: result, 
            description: extra || "Action Shot", 
            timestamp: new Date().toISOString() 
          };
          newData.actionImages = [...(newData.actionImages || []), newImage];
          break;
      }
      return { ...c, data: newData };
    }));
  };

  const addCharacters = useCallback((metas: ImageMeta[]) => {
    if (metas.length === 0) return;
    setCharacters(prev => {
        const newChars: CharacterState[] = metas.map(meta => {
            const initialMeta = { ...meta, isNamePending: true };
            const initialJobs: Job[] = [{
                id: generateId(),
                characterId: meta.id,
                type: JobType.NAME_DISCOVERY,
                status: JobStatus.PENDING,
                timestamp: new Date().toISOString(),
                priority: 2,
                prompt: PROMPTS[JobType.NAME_DISCOVERY],
                systemInstruction: ''
            }];
            return { meta: initialMeta, data: {}, jobs: initialJobs, isProcessing: true };
        });
        return [...prev, ...newChars];
    });
    if (!selectedId && metas.length > 0) setSelectedId(metas[0].id);
  }, [selectedId]);

  const setManualName = (id: string, name: string) => {
    setCharacters(prev => prev.map(c => {
        if (c.meta.id !== id) return c;
        return {
            ...c,
            meta: { ...c.meta, name, isNamePending: false },
            jobs: c.jobs.filter(j => j.type !== JobType.NAME_DISCOVERY)
        };
    }));
    setMissingNameIds(prev => prev.filter(mid => mid !== id));
  };
  
  const cancelManualName = (id: string) => {
      deleteCharacter(id);
      setMissingNameIds(prev => prev.filter(mid => mid !== id));
  };

  const deleteCharacter = useCallback((id: string) => {
    setCharacters(prev => prev.filter(c => c.meta.id !== id));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId]);

  const clearSession = useCallback(() => {
    setCharacters([]);
    setSelectedId(null);
    setLogs([]);
    setMissingNameIds([]);
  }, []);

  const handleRunJob = useCallback(async (jobType: JobType) => {
    if (!selectedId) return;
    const char = characters.find(c => c.meta.id === selectedId);
    if (!char) return;

    if (jobType === JobType.VIDEO || jobType === JobType.ACTION_VIDEO) await ensureApiKey();

    if (jobType === JobType.ACTION) {
        const count = Math.floor(Math.random() * (15 - 3 + 1)) + 3;
        const newJobs: Job[] = [];
        const { full: charName } = extractNameFromData(char.data, char.meta.name);
        for (let i = 0; i < count; i++) {
            const scenario = ACTION_SCENARIOS[Math.floor(Math.random() * ACTION_SCENARIOS.length)];
            const setting = ACTION_SETTINGS[Math.floor(Math.random() * ACTION_SETTINGS.length)];
            const desc = `${scenario} in a ${setting}`;
            const dynamicPrompt = `Generate an action image of this character: ${scenario} in a ${setting}. Mood: Fun, Positive.`;
            newJobs.push({
                id: generateId(),
                characterId: char.meta.id,
                type: JobType.ACTION,
                status: JobStatus.PENDING,
                timestamp: new Date().toISOString(),
                priority: 0,
                prompt: dynamicPrompt,
                actionDescription: desc, 
                systemInstruction: ''
            });
        }
        setCharacters(prev => prev.map(c => 
            c.meta.id === selectedId ? { ...c, isProcessing: true, jobs: [...c.jobs, ...newJobs] } : c
        ));
    } else {
        const newJob: Job = {
            id: generateId(),
            characterId: char.meta.id,
            type: jobType,
            status: JobStatus.PENDING,
            timestamp: new Date().toISOString(),
            priority: 0,
            prompt: '', 
            systemInstruction: ''
        };
        setCharacters(prev => prev.map(c => 
            c.meta.id === selectedId ? { ...c, isProcessing: true, jobs: [...c.jobs, newJob] } : c
        ));
    }
  }, [selectedId, characters]);

  const deleteJob = useCallback((charId: string, jobId: string) => {
      setCharacters(prev => prev.map(c => {
          if (c.meta.id !== charId) return c;
          return { ...c, jobs: c.jobs.filter(j => j.id !== jobId) };
      }));
  }, []);

  const repeatJob = useCallback((charId: string, oldJob: Job) => {
      setCharacters(prev => prev.map(c => {
        if (c.meta.id !== charId) return c;
        const newJob = { 
            ...oldJob, 
            id: generateId(), 
            status: JobStatus.PENDING, 
            timestamp: new Date().toISOString(),
            priority: 0,
            result: undefined,
            error: undefined,
            requestRaw: undefined,
            responseRaw: undefined
        };
        const updatedJobs = c.jobs.filter(j => j.id !== oldJob.id);
        return { ...c, jobs: [...updatedJobs, newJob], isProcessing: true };
      }));
  }, []);

  const speedUpJob = useCallback((charId: string, jobId: string) => {
      setCharacters(prev => prev.map(c => {
          if (c.meta.id !== charId) return c;
          return { ...c, jobs: c.jobs.map(j => j.id === jobId ? { ...j, priority: 1 } : j) };
      }));
  }, []);

  const cancelJob = useCallback((charId: string, jobId: string) => {
    setCharacters(prev => prev.map(c => {
        if (c.meta.id !== charId) return c;
        return { ...c, jobs: c.jobs.filter(j => j.id !== jobId) };
    }));
  }, []);

  const retryAllJobs = useCallback((status: JobStatus) => {
    setCharacters(prev => prev.map(c => {
        const jobsToRetry = c.jobs.filter(j => j.status === status);
        if (jobsToRetry.length === 0) return c;
        const newJobs = jobsToRetry.map(oldJob => ({
            ...oldJob,
            id: generateId(),
            status: JobStatus.PENDING,
            timestamp: new Date().toISOString(),
            priority: 0,
            result: undefined,
            error: undefined,
            requestRaw: undefined,
            responseRaw: undefined
        }));
        const remainingJobs = c.jobs.filter(j => j.status !== status);
        return { ...c, jobs: [...remainingJobs, ...newJobs], isProcessing: true };
    }));
  }, []);

  const deleteAllJobs = useCallback((status: JobStatus) => {
    setCharacters(prev => prev.map(c => ({ ...c, jobs: c.jobs.filter(j => j.status !== status) })));
  }, []);

  const getAllJobs = () => characters.flatMap(c => c.jobs);

  return {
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
    selectedChar: characters.find(c => c.meta.id === selectedId) || null,
    retryAllJobs,
    deleteAllJobs,
    missingNameIds,
    setManualName,
    cancelManualName
  };
};
