
export interface ImageMeta {
  id: string;
  name: string;
  fileSize: number;
  width: number;
  height: number;
  colorPalette: string;
  sourceType: 'web-drop' | 'file-drop' | 'upload';
  dataUrl: string;
  hasError: boolean;
  isNamePending?: boolean; // New flag to block actions while identifying name
}

export enum JobStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface Job {
  id: string;
  characterId: string; // Link back to character for easier lookup in global list
  type: JobType;
  status: JobStatus;
  timestamp: string;
  priority: number; // 0 = normal, 1 = high (Speed Up)
  prompt: string;
  systemInstruction: string;
  result?: string; // Markdown or URL
  requestRaw?: string;
  responseRaw?: string;
  error?: string;
  actionDescription?: string; // Specific to Action jobs for filename generation
}

export interface ActionImage {
  url: string;
  description: string;
  timestamp: string;
}

export interface CharacterData {
  personal?: string;
  clothing?: string;
  background?: string;
  shortStory?: string;
  gurps?: string;
  dnd?: string;
  videoUrl?: string;
  actionVideoUrl?: string;
  photorealism?: string;
  actionImages?: ActionImage[];
  jsonProfile?: string; // Stores the raw JSON string
}

export interface CharacterState {
  meta: ImageMeta;
  data: CharacterData; // Computed/Latest data for MainPanel display
  jobs: Job[]; // History of all jobs
  isProcessing: boolean; // General flag
}

export interface LogEntry {
  id: string;
  timestamp: string;
  title: string;
  requestRaw: string;
  responseRaw: string;
  isExpanded: boolean;
}

export enum JobType {
  NAME_DISCOVERY = 'Name Identification', // New Job Type
  PERSONAL = 'Personal Data',
  CLOTHING = 'Clothing Description',
  BACKGROUND = 'Background Story',
  SHORT_STORY = 'Short Story',
  GURPS = 'GURPS Character',
  DND = 'D&D Character',
  VIDEO = 'Turntable Video',
  ACTION_VIDEO = 'Action Video',
  PHOTO_REALISM = 'Photorealistic Image',
  ACTION = 'Action Image',
  ANALYSIS = 'Error Analysis',
  SCHEMA_MAPPING = 'Schema Mapping'
}

export interface TabConfig {
  id: keyof CharacterData;
  label: string;
}
