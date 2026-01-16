
import { TabConfig, JobType } from '../types';

export const TABS: TabConfig[] = [
  { id: 'personal', label: 'Personal' },
  { id: 'clothing', label: 'Clothes' },
  { id: 'background', label: 'Background' },
  { id: 'shortStory', label: 'Story' },
  { id: 'gurps', label: 'GURPS' },
  { id: 'dnd', label: 'D&D' },
  { id: 'videoUrl', label: 'Video' },
  { id: 'actionVideoUrl', label: 'Action Video' },
  { id: 'photorealism', label: 'Realism' },
  { id: 'actionImages', label: 'Action' },
  { id: 'jsonProfile', label: 'JSON' },
];

export const SYSTEM_INSTRUCTIONS_DOC = `# System Instructions - Comprehensive Recreation Guide

## 1. Vision and Identity
**Character Maker** by **Katje B.V.** is more than a tool; it is a professional-grade RPG orchestration suite. Designed for high-fidelity character generation, it leverages the cutting edge of GenAI (Gemini, Veo, Imagen) to transform simple visual inputs into complex, multi-modal assets. 

### Identity Pillars:
- **Quality First:** Every generated string and pixel must reflect a professional RPG standard.
- **Atmospheric Design:** A dark, lavender-hinted theme provides a non-distracting, focused environment for creators.
- **Traceability:** In professional workflows, knowing *how* an asset was generated is as important as the asset itself. The system captures every raw interaction.

---

## 2. Technical Architecture Specification

### 2.1 Front-End Framework
- **Core:** React 19 (strictly required). Use standard functional components and hooks.
- **Styling:** Tailwind CSS for layout, with specific global CSS overrides in \`index.html\` for Markdown and custom components.
- **Module System:** ES6 Modules with import maps for browser-native loading.

### 2.2 Layer-Based Design
To maintain a high quality of code, developers must follow the KATJE technical stack:
1. **View Layer (\`/components\`):** Pure presentation. These components handle rendering and event propagation. They do not contain business logic.
2. **Logic Layer (\`/hooks\`):** Encapsulated state machines. These hooks manage the complex dependencies between character data and AI job queues.
3. **Data Layer (\`/services\`):** Atomic API clients. Each service module is independent and manages a specific provider (e.g., Gemini, GitHub).
4. **Utility Layer (\`/utils\`):** Pure, side-effect-free functions. Use for data sanitization, file processing, and document generation.

---

## 3. UI/UX Requirements

### 3.1 The "Holy Trinity" Layout
The application space is partitioned into a three-column layout:
- **Left Sidebar (20vw):** Character Navigator. Shows the current library of active identities.
- **Main View (Center):** Drop zone and Tabbed Content. The primary workshop where content is viewed and edited.
- **Right Sidebar (20vw):** Technical Inspector. Provides metadata about the active record and current job completion percentages.

### 3.2 Dialog Standards
All dialogs must be custom-built (no browser native alerts).
- **Global Dimensions:** 95vw width and 95vh height for primary windows.
- **Nested Dimensions:** 90vw width and 90vh height for secondary overlays.
- **Header Controls:** A title on the left, and two distinct icons on the right: a Green Checkmark (OK) and a Red Cross (Cancel).

### 3.3 Spinners
Spinners are a vital feedback mechanism. They must be available in multiple colors (White, Rainbow, etc.) and specific sizes (50px to 400px). The design is a "ball running in circles."

---

## 4. Feature Modules

### 4.1 Job Management Engine
The status bar manages an asynchronous queue.
- **Concurrency:** Maximum of 5 active AI jobs.
- **Priority:** High, Normal, Low.
- **Error Recovery:** Support for "Retry All" on failed jobs. Detect 429 errors and automatically pause pending operations.

### 4.2 Document Parsing (Markdown to DOCX)
A specialized utility converts Markdown into high-quality Microsoft Word documents. It must handle headers, bolding, italics, and table structures natively, stripping raw markdown artifacts to ensure the output looks hand-written.

### 4.3 Data Visualization
JSON and XML data from the AI must be displayed in a proprietary \`DataTreeView\` control. This control allows for node expansion and ensures that keys and values are displayed on a single, readable line.

---

## 5. Security and API Integrity
- **API Keys:** Handled via the secure Google AI Studio environment variable system. Never prompt the user for a key manually unless using the specific \`openSelectKey\` dialog for Imagen/Veo.
- **Sanitization:** All raw data logged to the console must be sanitized to truncate large Base64 strings, preserving only the technical structure of the request.
`;

export const USER_MANUAL_DOC = `# Character Maker - Operator's Manual

## 1. Welcome to the Character Maker Suite
Thank you for choosing Character Maker by **Katje B.V.** This manual provides a complete walkthrough of the system's capabilities, from basic character creation to advanced cinematic video generation.

---

## 2. Getting Started

### 2.1 The Import Process
To begin, drag an image file (PNG or JPEG) into the central drop zone. You can also use **File > Upload Image**.
- **Naming Discovery:** The system will immediately attempt to identify a name for your character based on the filename or text within the image.
- **Manual Input:** If the AI is unsure, a "Name Required" dialog will appear. You can enter a custom name or use the 🎲 Randomizer to generate a lore-friendly identity.

### 2.2 Navigation
- Use the **Left Sidebar** to switch between different characters in your session.
- Use the **Main Tabs** (Personal, Clothes, Story, etc.) to view different aspects of the character.
- The **Status Bar** tracks all background AI processes.

---

## 3. The Action Menu

The **Action** menu is the engine of the application. Most actions require "Personal Data" to be established first to provide context for further generation.

### 3.1 Creative Content
- **Personal Data:** Analyzes the image for age, gender, physique, and distinguishing features.
- **Clothing Description:** Generates a detailed breakdown of attire, materials, and accessories.
- **Background Story:** Crafts a rich narrative history, birthplace, and family lineage.
- **Short Story:** Generates an epic, 2,500+ word short story. This is perfect for immersive character building.

### 3.2 Technical Stats
- **D&D 5e:** Generates a standard Dungeons & Dragons Fifth Edition character sheet.
- **GURPS 4e:** Creates a technical GURPS sheet (typically 200 points) including attributes, advantages, and skills.
- **JSON Profile:** Maps all discovered data into a strict JSON schema for integration with other RPG tools.

### 3.3 Media Generation
- **Turntable Video:** Creates a 360-degree orbit of your character using the Veo model.
- **Action Video:** Directs the character to perform a lore-appropriate action in a single cinematic take.
- **Photorealism:** Transforms your source image into a high-definition 8k realistic portrait.
- **Action Shot:** Generates a set of action images (usually 3-15) of your character in various scenarios (e.g., cooking, exploring, fighting).

---

## 4. Technical Tools

### 4.1 System Console
Access via **System > System Console**. This tool displays every interaction between the app and the AI servers. It is essential for troubleshooting or for advanced users who want to see the "raw logic" of the character synthesis.

### 4.2 Exporting Your Data
You can export your character dossier in multiple formats:
- **Download Tab:** Saves the current view as a Markdown (.md) file.
- **Print Tab:** Opens a clean, print-friendly version of the document.
- **Master Dossier:** Combines every generated section into one massive document.
- **Word Document (.docx):** Generates a professional Microsoft Word file with images and clean formatting.

---

## 5. Troubleshooting

### 5.1 Job Failures
If a job turns red in the status bar:
1. Click the job counter to open the queue.
2. Select **View Record**.
3. Go to the **Diagnostic Terminal** tab.
4. Use **Initiate AI Analysis** to have an AI technician explain the error in plain English.

### 5.2 API Throttling (429 Errors)
If you see the "ENGINE THROTTLED" message, the AI servers are busy. The app will automatically pause pending jobs. Wait a few seconds, then click **Retry Failed** in the job menu to resume.
`;

export const CODE_OVERVIEW_DOC = `# Technical Manifest: Code Overview

## 1. Logical Framework

The application is built on a "Service-Oriented Hook Architecture." This means that UI components never communicate with APIs directly; they consume state and methods provided by custom hooks, which in turn use specialized service modules.

---

## 2. Directory and File breakdown

### 2.1 Core Services (\`/services\`)
- **\`gemini.service.ts\`**: Primary orchestrator for text analysis, name identification, and error diagnosis.
- **\`veo.service.ts\`**: Specialized module for long-running video generation operations. Handles polling and asset downloading.
- **\`imagen.service.ts\`**: Manages image editing and upscaling using the nano-banana series models.
- **\`api/github.service.ts\`**: Handles identity verification and secure authentication via GitHub tokens.

### 2.2 Hooks and State Management (\`/hooks\`)
- **\`useCharacterManager.ts\`**: The heart of the app. It maintains the character registry and implements the Job Queue logic. It ensures that only 5 jobs run concurrently and handles priority escalation.
- **\`useAuth.ts\`**: Manages the persistent session state for the user's GitHub identity.

### 2.3 UI Components (\`/components\`)
- **\`DialogBase.tsx\`**: A universal container that enforces KATJE design standards (size, headers, buttons).
- **\`DataTreeView.tsx\`**: A specialized recursive component for visualizing nested JSON and XML data.
- **\`StatusBar.tsx\`**: A high-density UI component that displays job health, resource usage, and throttle status.

### 2.4 Utilities (\`/utils\`)
- **\`docx.utils.ts\`**: A complex document assembler using the \`docx\` library. It performs regex-based markdown stripping to ensure clean Word output.
- **\`image.utils.ts\`**: Handles image resizing, conversion to PNG, and palette analysis.

---

## 3. Data Structures

### 3.1 Job Object
\`\`\`typescript
interface Job {
  id: string;
  characterId: string;
  type: JobType;
  status: JobStatus;
  priority: number;
  prompt: string;
  result?: string;
  requestRaw?: string;
  responseRaw?: string;
}
\`\`\`

### 3.2 Character State
\`\`\`typescript
interface CharacterState {
  meta: ImageMeta;
  data: CharacterData;
  jobs: Job[];
  isProcessing: boolean;
}
\`\`\`

---

## 4. Key Performance Indicators (KPIs)

- **Layout Stability:** CSS ensures zero-layout-shift (ZLS) during job updates.
- **Accessibility:** Large font sizes (18px base) and high-contrast colors ensure readability.
- **Traceability:** 100% of API traffic is captured and available for inspection in the console.
`;

// Added missing CHANGES_DOC export
export const CHANGES_DOC = `# System Evolution - Changelog

## v2.5.0 (Current)
- Implemented Multi-Job Concurrency Management (max 5 active slots).
- Integrated Veo 3.1 for cinematic character videos.
- Enhanced Imagen 2.5 support for photorealistic rendering.
- Added Microsoft Word (.docx) export with markdown cleanup.
- Refined dark-lavender UI theme and custom dialog framework.

## v2.0.0
- Automated character name discovery via visual AI.
- Added GURPS 4e and D&D 5e sheet generators.
- Built-in System Console for raw API interaction tracing.
- Added library reference system for RPG rulesets.

## v1.0.0
- Core character analysis from image uploads.
- Markdown documentation rendering.
- Basic character state persistence.
`;
