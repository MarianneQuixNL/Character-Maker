
import { GoogleGenAI } from "@google/genai";
import { safeJSON } from "../utils/sanitizer.utils";
import { SAFETY_SETTINGS } from "../constants/prompts.constants";

export interface VeoGenerationConfig {
  model?: string;
  resolution?: '720p' | '1080p';
  aspectRatio?: '16:9' | '9:16';
  numberOfVideos?: number;
}

export const generateVideo = async (
  prompt: string,
  imageBase64: string,
  config: VeoGenerationConfig = {}
): Promise<{ videoUrl: string; requestRaw: string; responseRaw: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = config.model || 'veo-3.1-fast-generate-preview';
  
  const imagePart = {
    imageBytes: imageBase64.split(',')[1],
    mimeType: 'image/png',
  };

  const operationConfig = {
    numberOfVideos: config.numberOfVideos || 1,
    resolution: config.resolution || '720p',
    aspectRatio: config.aspectRatio || '9:16',
    safetySettings: SAFETY_SETTINGS
  };

  const requestPayload = {
    model,
    prompt,
    image: imagePart,
    config: operationConfig
  };

  const requestRaw = safeJSON(requestPayload);

  let operation = await ai.models.generateVideos(requestPayload);

  // Polling
  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  // Capture full response for debugging before checking for URI
  const responseRaw = safeJSON(operation);

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) {
     throw new Error(`Video generation completed but no URI returned. Full response: ${responseRaw}`);
  }

  const videoUrlWithKey = `${videoUri}&key=${process.env.API_KEY}`;
  const videoRes = await fetch(videoUrlWithKey);
  if (!videoRes.ok) throw new Error(`Failed to download video: ${videoRes.statusText}`);
  const videoBlob = await videoRes.blob();
  const videoUrl = URL.createObjectURL(videoBlob);

  return {
    videoUrl,
    requestRaw,
    responseRaw
  };
};
