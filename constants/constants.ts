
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

export const SYSTEM_INSTRUCTIONS_DOC = `# System Instructions

## 1. Application Identity & Purpose

**Application Name:** Character Maker
**Developer:** Katje B.V. ("Knowledge And Technology Joyfully Engaged")
**License:** MIT
**Version:** 2.5.0 (Story & Action Expansion)

**Character Maker** is a specialized, high-fidelity web application designed for Tabletop RPG players and Game Masters. Its primary function is to interpret visual character concepts (images) and transmute them into playable data, rich narratives, technical statistics, and media assets using advanced Artificial Intelligence.

---

## 2. Architectural Guidelines

### 2.1 Core Philosophy: Separation of Concerns
The codebase strictly adheres to a layer-based architecture. This ensures maintainability, scalability, and ease of refactoring.
*   **Logic Isolation:** Business logic never resides in UI components.
*   **State Isolation:** Complex state management is encapsulated in custom Hooks.
*   **Service Independence:** External API integrations are siloed in dedicated Service modules.

### 2.2 Directory Structure & Responsibilities
*   **/components (View Layer):** Pure React components. Responsible only for rendering and UI interactions. Must be composed of small, atomic units.
*   **/hooks (Logic Layer):** Custom React hooks (e.g., \`useCharacterManager\`). Handles state, effects, and cross-component logic.
*   **/services (Data Layer):** Pure TypeScript modules. Interfaces with external APIs (Gemini, Veo, Imagen, Cloud Vision, etc.). Contains NO React code.
*   **/utils (Helper Layer):** Stateless utility functions for data transformation, file handling, and markdown processing.
*   **/constants (Config Layer):** Static data, prompt templates, and documentation strings.

---

## 3. User Interface Specification

### 3.1 Visual Language (CSS/Theme)
*   **Color Palette:** Dark mode utilizing "Dark Slate/Lavender" hues.
    *   *App Background:* \`#1e1b26\`
    *   *Panel Background:* \`#2d2a3b\`
    *   *Accents:* Violet (\`#8b5cf6\`), Green (\`#22c55e\` for success), Red (\`#ef4444\` for error).
*   **Typography:** Sans-serif for UI, Monospace for code/logs. High contrast text (White/Light Gray) on dark backgrounds.

### 3.2 Global Layout
The application frame consists of four persistent areas:
1.  **Header (Top):** Menu bar and Logo.
2.  **Sidebar (Left):** Character list, thumbnails, and quick status indicators.
3.  **Main Window (Center):** Tabbed interface for content display (Markdown rendered) and Media Galleries.
4.  **Status Bar (Bottom):** Job queue visualization and management.

---

## 4. AI Interaction Protocols

### 4.1 Prompt Engineering
*   **System Instructions:** Passed separately from user prompts where supported.
*   **Safety:** Strict adherence to SFW content. Avoid prohibited terms.
*   **Context:** All generated content assumes an RPG context but treats characters as "real" entities within that fiction.

### 4.2 Error Handling
*   **Graceful Failure:** UI must not crash on API errors.
*   **Analysis:** Provide an "Analyze Error" function using a lightweight model (\`gemini-3-flash-preview\`) to explain failures to the user.
*   **Logging:** All raw requests and responses must be captured in the Console log for debugging.
`;

export const USER_MANUAL_DOC = `# User Manual

**Application:** Character Maker
**Version:** 2.5
**Developer:** Katje B.V.

---

## Introduction

Welcome to **Character Maker**, the ultimate companion for Game Masters and creative writers. This tool harnesses the power of Google's Gemini, Veo, and Imagen AI models to breathe life into your character concepts. Simply upload an image, and let the AI deduce the personal details, equipment, backstory, and even game statistics.

---

## Generating Content

### Text Generation
Select a character, then go to **Action** and choose:
*   **Personal Data:** Name, Age, Gender, Physical description.
*   **Clothing Description:** Detailed analysis of attire and equipment.
*   **Background Story:** A creative origin story and history.
*   **Short Story:** An immersive 2,500+ word narrative following the character.
*   **GURPS / D&D:** Generates a full character sheet for the respective system.

### Video Generation (Veo)
Select **Action > Generate Turntable Video**.
*   The AI will animate your character performing a subtle idle animation with a 360-degree camera move.

Select **Action > Generate Action Video**.
*   The AI will animate your character performing an action fitting their environment in a single-take cinematic shot.
`;

export const CODE_OVERVIEW_DOC = `# Code Overview

## 1. Project Structure

The project follows a strict feature-based and layer-based separation. UI logic is in \`.tsx\` files, business logic in \`.ts\` files.

---

## 2. Services Layer (\`/services\`)

### Core Services
*   **\`gemini.service.ts\`**: The primary orchestrator.
*   **\`veo.service.ts\`**: Dedicated to Video Generation (Veo models).
*   **\`imagen.service.ts\`**: Dedicated to Image Manipulation (Imagen models).

---

## 3. State Management (\`/hooks\`)

### \`useCharacterManager.ts\`
Manages character lists, job queues, and data updates. It ensures that complex dependencies (like Personal Data) are met before allowing further jobs.

---

## 4. Document Generation (\`/utils\`)

### \`docx.utils.ts\`
A production-quality generator for Word documents. It parses Markdown into native OpenXML structures, ensuring bold, italic, and header styles are correctly applied while stripping raw Markdown tags.
`;

export const CHANGES_DOC = `# Change Log

**Current Version:** 2.5.0
**Last Updated:** ${new Date().toLocaleString()}

---

### Update: Action Video & Short Stories
**Request:** "Add Action Video (single take), add Short Story tab (2500+ words), fix Markdown syntax leaks in Word documents, include story in combined exports."

**Changes:**
1.  **Action Video:** New job type and tab added. Uses Veo model to generate a single-take action scene fitting the environment.
2.  **Short Story:** New job type and tab added. Generates a long-form narrative. Placed between Background and GURPS in documents.
3.  **Docx Utility Fixes:** Re-engineered the Markdown-to-native parser in \`docx.utils.ts\` to aggressively strip Markdown symbols (\`**\`, \`#\`, etc.) before styling, ensuring a clean, professional look in Word.
4.  **Combined Export:** Updated combined Markdown and Word generation to include the new Short Story section.
`;
