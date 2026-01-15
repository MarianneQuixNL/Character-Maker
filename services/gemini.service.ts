
import { GoogleGenAI } from "@google/genai";
import { JobType, JobStatus, Job } from '../types';
import { PROMPTS, SYSTEM_INSTRUCTION, IMAGE_SYSTEM_INSTRUCTION, VIDEO_SYSTEM_INSTRUCTION, SAFETY_SETTINGS } from '../constants/prompts.constants';
import { generateVideo } from './veo.service';
import { editImageWithPrompt } from './imagen.service';
import { safeJSON } from '../utils/sanitizer.utils';

export const ensureApiKey = async (): Promise<boolean> => {
  // @ts-ignore
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    // @ts-ignore
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
       // @ts-ignore
       await window.aistudio.openSelectKey();
    }
    return true;
  }
  return true;
};

export const openApiKeySelection = async (): Promise<void> => {
  // @ts-ignore
  if (window.aistudio && window.aistudio.openSelectKey) {
    // @ts-ignore
    await window.aistudio.openSelectKey();
  }
};

interface PromptContext {
  name: string;
  personalData?: string;
  clothing?: string;
  background?: string;
  shortStory?: string;
  actionPrompt?: string;
  textContext?: string;
}

const getJobPrompt = async (jobType: JobType, filename: string, context: PromptContext): Promise<string> => {
  if (jobType === JobType.ACTION && context.actionPrompt) {
    return context.actionPrompt;
  }
  let rawPrompt = PROMPTS[jobType] || "Analyze this image.";
  if (jobType === JobType.SCHEMA_MAPPING) {
     const res = await fetch('character_schema.json');
     const schema = await res.text();
     rawPrompt = rawPrompt.replace('{{SCHEMA}}', schema).replace('{{TEXT_CONTEXT}}', context.textContext || "");
  }

  return rawPrompt
    .replace('{{FILENAME}}', filename)
    .replace('{{NAME}}', context.name)
    .replace(/{{NAME}}/g, context.name) // Catch duplicates
    .replace('{{PERSONAL_DATA}}', context.personalData || "")
    .replace('{{CLOTHING_DATA}}', context.clothing || "")
    .replace('{{BACKGROUND_DATA}}', context.background || "");
};

export const identifyCharacterName = async (
    base64Image: string,
    filename: string,
    onLogRequest?: (req: string) => void
): Promise<{ name: string | null, requestRaw: string, responseRaw: string }> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = PROMPTS[JobType.NAME_DISCOVERY].replace('{{FILENAME}}', filename);
    const requestPayload = {
        model: 'gemini-3-flash-preview', 
        contents: { parts: [{ inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } }, { text: prompt }] },
        config: { responseMimeType: "application/json", safetySettings: SAFETY_SETTINGS }
    };
    const requestRaw = safeJSON(requestPayload);
    if (onLogRequest) onLogRequest(requestRaw);
    try {
        const response = await ai.models.generateContent(requestPayload);
        const json = JSON.parse(response.text || '{}');
        return { name: json.name || null, requestRaw, responseRaw: safeJSON(response) };
    } catch (e) {
        return { name: null, requestRaw, responseRaw: String(e) };
    }
};

/**
 * Analyzes a failed job's error using AI to provide a human-readable explanation.
 */
export const analyzeErrorService = async (job: Job): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `You are a technical support specialist for an AI character generator.
Analyze the following failed job and explain the error in plain, helpful English.

JOB DATA:
- Type: ${job.type}
- Priority: ${job.priority}
- Timestamp: ${job.timestamp}

ERROR DETAILS:
- Reported Error: ${job.error}

RAW INTERACTION (Truncated):
- Request: ${job.requestRaw?.substring(0, 1000)}
- Response: ${job.responseRaw?.substring(0, 1000)}

Explain what likely went wrong and suggest if the user should try again or check settings.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "AI analysis returned no content.";
  } catch (e) {
    return `Unable to analyze error via AI: ${String(e)}`;
  }
};

export const runJobService = async (
  jobType: JobType, 
  base64Image: string, 
  filename: string,
  context: PromptContext,
  onLogRequest?: (requestRaw: string) => void
): Promise<Partial<Job>> => {
  let prompt = '';
  let requestRaw = '';
  try {
    prompt = await getJobPrompt(jobType, filename, context);

    if (jobType === JobType.VIDEO || jobType === JobType.ACTION_VIDEO) {
      const structuredPrompt = `SUBJECT: ${context.name}\nTASK: ${prompt}\nAPPEARANCE: ${context.personalData}\nATTIRE: ${context.clothing}\nENV: ${context.background}`;
      const { videoUrl, requestRaw: req, responseRaw: res } = await generateVideo(structuredPrompt, base64Image);
      if (onLogRequest) onLogRequest(req);
      return { prompt: structuredPrompt, result: videoUrl, requestRaw: req, responseRaw: res, status: JobStatus.SUCCESS };
    } 
    
    if (jobType === JobType.PHOTO_REALISM || jobType === JobType.ACTION) {
      const extraParts = [
        `CHARACTER: ${context.name}`,
        `PERSONAL_DATA: ${context.personalData || 'N/A'}`,
        `CLOTHING: ${context.clothing || 'N/A'}`,
        `SETTING: ${context.background || 'N/A'}`
      ];
      const { imageUrl, requestRaw: req, responseRaw: res } = await editImageWithPrompt(prompt, base64Image, {
        aspectRatio: jobType === JobType.ACTION ? '4:3' : '1:1',
        systemInstruction: IMAGE_SYSTEM_INSTRUCTION,
        extraParts
      });
      if (onLogRequest) onLogRequest(req);
      return { prompt, result: imageUrl, requestRaw: req, responseRaw: res, status: JobStatus.SUCCESS };
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const requestPayload = {
      model: 'gemini-3-pro-preview',
      contents: { parts: [{ inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } }, { text: prompt }] },
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION, 
        safetySettings: SAFETY_SETTINGS, 
        responseMimeType: jobType === JobType.SCHEMA_MAPPING ? "application/json" : undefined 
      }
    };
    requestRaw = safeJSON(requestPayload);
    if (onLogRequest) onLogRequest(requestRaw);
    const response = await ai.models.generateContent(requestPayload);
    return { prompt, result: response.text, requestRaw, responseRaw: safeJSON(response), status: JobStatus.SUCCESS };

  } catch (error: any) {
    return { prompt, result: "Job Failed", requestRaw: requestRaw || `Failed at construction`, responseRaw: String(error), error: String(error), status: JobStatus.ERROR };
  }
};
