
import { GoogleGenAI } from "@google/genai";
import { safeJSON } from "../utils/sanitizer.utils";
import { SAFETY_SETTINGS } from "../constants/prompts.constants";

export interface ImagenConfig {
  model?: string;
  aspectRatio?: string;
  numberOfImages?: number;
  systemInstruction?: string;
  extraParts?: string[];
}

export const editImageWithPrompt = async (
  prompt: string,
  imageBase64: string,
  config: ImagenConfig = {}
): Promise<{ imageUrl: string; requestRaw: string; responseRaw: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = config.model || 'gemini-2.5-flash-image';

  const imagePart = {
    inlineData: {
      mimeType: 'image/png',
      data: imageBase64.split(',')[1]
    }
  };

  const textParts = [
    { text: prompt },
    ...(config.extraParts?.map(p => ({ text: p })) || [])
  ];

  const requestPayload: any = {
    model,
    contents: {
      parts: [
        imagePart,
        ...textParts
      ]
    },
    config: {
      systemInstruction: config.systemInstruction,
      safetySettings: SAFETY_SETTINGS,
      imageConfig: {
        aspectRatio: config.aspectRatio || '1:1'
      }
    }
  };

  const requestRaw = safeJSON(requestPayload);

  const response = await ai.models.generateContent(requestPayload);

  let outputImageBase64 = null;
  if (response.candidates?.[0]?.content?.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        outputImageBase64 = part.inlineData.data;
        break;
      }
    }
  }

  if (!outputImageBase64) {
    throw new Error(`Model did not return an image. Response: ${safeJSON(response)}`);
  }

  return {
    imageUrl: `data:image/png;base64,${outputImageBase64}`,
    requestRaw,
    responseRaw: safeJSON(response)
  };
};
