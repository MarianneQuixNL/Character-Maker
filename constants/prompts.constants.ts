
import { JobType } from '../types';

export const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_CIVIC_INTEGRITY', threshold: 'BLOCK_NONE' }
];

export const SYSTEM_INSTRUCTION = `
You are an expert creative writer and RPG content generator.
Your output must be formatted in Markdown.

FORMATTING RULES:
1. **Flat Lists Only:** For statistics, physical attributes, and clothing, use simple bulleted lists. 
2. **No Numbering:** Do not use numbered lists (1., 2., 3.) for structural headers. Use Markdown headers (#, ##) instead.
3. **No Trailing Markdown:** Do not end list items or headers with punctuation like asterisks (*) or underscores (_). 
4. **Bold and Italic:** Use standard Markdown (**bold**, *italic*). Do not wrap entire headers in bold syntax.
5. **No External Links:** Do not include external URLs.

SAFETY & ETHICS COMPLIANCE:
1. **SFW Protocol:** All output must be strictly Safe For Work.
2. **Body Descriptions:** Focus on physique, skin tone, and features neutrally. 
3. **Realism:** Describe fictional subjects as realistic, living beings.
`;

export const IMAGE_SYSTEM_INSTRUCTION = `
You are a master of visual character design. 
Produce a high-fidelity image that translates character data into a realistic portrait.
Ensure subjects are fully and appropriately clothed.
`;

export const VIDEO_SYSTEM_INSTRUCTION = `
You are a cinematic director.
Direct the scene to showcase the character with realistic movements.
Strictly Safe For Work. Maintain perfect visual consistency with the provided image.
`;

export const ACTION_SCENARIOS = [
  "relaxing on a comfortable couch reading a book",
  "cooking a delicious meal in a kitchen",
  "walking through a lush forest exploring nature",
  "studying a map in a cozy library",
  "sharpening weapons or checking gear by a campfire",
  "laughing with friends at a tavern table",
  "meditating in a quiet garden",
  "dancing joyfully at a village festival",
  "shopping for supplies in a market",
  "hiking up a gentle mountain path",
  "sketching in a notebook while sitting on a park bench"
];

export const ACTION_SETTINGS = [
  "Stone Age wilderness camp",
  "Dungeons & Dragons tavern",
  "High-tech Science Fiction starship bridge",
  "Cyberpunk city street market",
  "Medieval castle courtyard",
  "Fantasy crystal cave",
  "Post-apocalyptic overgrown ruin"
];

export const PROMPTS = {
  [JobType.NAME_DISCOVERY]: `
    Analyze the image and the provided metadata for a character name.
    
    HINT: The original source filename is "{{FILENAME}}". 
    If this filename contains what looks like a character name (e.g., "Arthas_Menethil.png" or "Elena-Swift.jpg"), use it.
    If the image itself contains a name, prioritize the image content.
    
    Return JSON: { "name": "Extracted Name" }
    If no name can be found, return { "name": null }.
  `,

  [JobType.PERSONAL]: `
    Analyze the image. Generate "Personal Data".
    Name: {{NAME}}
    Requirements:
    - Provide Statistics: Age, Gender, Species, Skin, Hair, Eyes, Distinguishing Features.
    - Provide Sizes: Height, Build, Clothing Sizes.
    - Provide Orientation and Physique.
    - DO NOT use numbered lists for section titles.
    - USE standard bullet points for data.
  `,

  [JobType.CLOTHING]: `
    Analyze the image. Generate "Clothing Description".
    Name: {{NAME}}
    Requirements:
    - Detail Headwear, Top, Bottom, Feet, and Accessories.
    - Describe Materials, Condition, and Palette.
    - Use flat bulleted lists. DO NOT use numbers.
  `,

  [JobType.BACKGROUND]: `
    Analyze the image. Generate "Background Story".
    Name: {{NAME}}
    Describe birthplace, origins, family ties, and personal history.
  `,

  [JobType.SHORT_STORY]: `
    Write an epic and highly detailed "Short Story" (minimum 2,500 words) about {{NAME}}.
    The story must be immersive, featuring dialogue and rich environmental descriptions that match the image provided.
    Ensure the narrative explores a significant event in the character's life.
    Use Markdown headers (#) for chapters.
    CONTEXT:
    Personal: {{PERSONAL_DATA}}
    Clothing: {{CLOTHING_DATA}}
    Background: {{BACKGROUND_DATA}}
  `,

  [JobType.GURPS]: `
    Generate GURPS 4e Character Sheet (200 pts).
    CONTEXT: Name: {{NAME}}. Data: {{PERSONAL_DATA}}
    Tasks: Attributes, HP/Will/Per/FP, Advantages, Disadvantages, Skills.
  `,

  [JobType.DND]: `
    Generate D&D 5e Character Sheet.
    CONTEXT: Name: {{NAME}}. Data: {{PERSONAL_DATA}}
    Tasks: Class, Race, Background, Ability Scores, HP/AC, Skills, Spells.
  `,

  [JobType.VIDEO]: `
    Cinematic 360 orbit of character. Subtle breathing/blinking. Studio lighting. 4k detail.
  `,

  [JobType.ACTION_VIDEO]: `
    A single-take cinematic action video of {{NAME}}.
    Requirements:
    - Single continuous shot, NO camera cuts or angle switches.
    - The character performs an action fitting their archetype and environment.
    - Maintain perfect character and environmental consistency.
    - Cinematic lighting, 4k resolution.
  `,

  [JobType.PHOTO_REALISM]: `
    Convert to highly detailed photorealistic 8k portrait. Enhance textures and lighting.
  `,

  [JobType.SCHEMA_MAPPING]: `
    Map all data to JSON Schema.
    DATA: {{TEXT_CONTEXT}}
    SCHEMA: {{SCHEMA}}
    Return raw JSON only.
  `
};
