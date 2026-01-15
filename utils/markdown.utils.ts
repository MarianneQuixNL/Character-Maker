
import { LogEntry, CharacterData } from '../types';
import { marked } from 'marked';

export const renderMarkdown = (markdown: string): string => {
  try {
    // marked.parse returns a string synchronously by default in this version context
    return marked.parse(markdown) as string;
  } catch (e) {
    console.error("Markdown rendering failed", e);
    // Fallback to simple text display with line breaks
    return markdown.replace(/\n/g, '<br/>');
  }
};

export const printMarkdown = (htmlContent: string) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <html>
      <head>
        <title>Print Document</title>
        <style>
          body { font-family: sans-serif; padding: 20px; }
          .markdown-body { font-size: 14px; line-height: 1.6; color: #24292e; }
          h1, h2, h3 { color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.3em; margin-top: 24px; margin-bottom: 16px; }
          h1 { font-size: 2em; font-weight: 600; }
          h2 { font-size: 1.5em; font-weight: 600; }
          p { margin-bottom: 16px; }
          ul, ol { padding-left: 2em; margin-bottom: 16px; }
          ul { list-style-type: disc; }
          ol { list-style-type: decimal; }
          code { background-color: #f3f4f6; padding: 2px 4px; border-radius: 4px; font-family: monospace; }
          pre { background-color: #f6f8fa; padding: 16px; border-radius: 6px; overflow: auto; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; display: table; }
          th, td { border: 1px solid #dfe2e5; padding: 6px 13px; }
          th { background-color: #f6f8fa; font-weight: 600; }
          tr:nth-child(2n) { background-color: #f6f8fa; }
          img { max-width: 100%; height: auto; display: block; margin: 20px auto; }
          .title-page { text-align: center; margin-bottom: 40px; page-break-after: always; }
          .title-page h1 { border-bottom: none; font-size: 3em; margin-bottom: 40px; }
          .title-page img { max-height: 500px; border: 4px solid #333; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.2); }
        </style>
      </head>
      <body class="markdown-body">
        ${htmlContent}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};

export const exportLogsToMarkdown = (logs: LogEntry[]) => {
  let content = "# Character Maker Console Log Export\n\n";
  logs.forEach(log => {
    content += `## ${log.title} (${new Date(log.timestamp).toLocaleString()})\n\n`;
    content += `### Request\n\`\`\`\n${log.requestRaw}\n\`\`\`\n\n`;
    content += `### Response\n\`\`\`\n${log.responseRaw}\n\`\`\`\n\n`;
    content += "---\n\n";
  });

  downloadStringAsFile(content, `character_maker_logs_${Date.now()}.md`);
};

export const downloadStringAsFile = (content: string, filename: string, mimeType: string = 'text/markdown') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  downloadUrlAsFile(url, filename);
  URL.revokeObjectURL(url);
};

export const downloadUrlAsFile = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export const extractNameFromData = (data: CharacterData, fallbackFilename: string): { first: string, last: string, full: string } => {
  let fullName = "";
  
  // Try to find Name in personal data
  if (data.personal) {
    const match = data.personal.match(/(?:\*\*|__)?Name(?:\*\*|__)?:\s*([^\n]+)/i);
    if (match && match[1]) {
      fullName = match[1].trim();
    }
  }

  // Fallback to filename (remove extension)
  if (!fullName) {
    fullName = fallbackFilename.replace(/\.[^/.]+$/, "");
  }

  // Clean up any markdown artifacts just in case
  fullName = fullName.replace(/[*_]/g, '');

  const parts = fullName.split(' ');
  const first = parts[0] || "Unknown";
  const last = parts.length > 1 ? parts.slice(1).join('_') : "Character";
  
  return { first, last, full: fullName };
};

export const combineCharacterMarkdown = (data: CharacterData, name: string, imageSrc?: string): string => {
  let combined = "";

  // Title Page
  if (imageSrc) {
     // Use HTML for better control in markdown renderers
     combined += `<div class="title-page">\n`;
     combined += `<h1>${name}</h1>\n`;
     combined += `<img src="${imageSrc}" alt="${name}" />\n`;
     combined += `</div>\n\n`;
     // Page break for printers
     combined += `<div style="page-break-after: always;"></div>\n\n`;
  } else {
     combined += `# Character Profile: ${name}\n\n`;
  }

  if (data.personal) combined += `## Personal Data\n\n${data.personal}\n\n---\n\n`;
  if (data.clothing) combined += `## Clothing Description\n\n${data.clothing}\n\n---\n\n`;
  if (data.background) combined += `## Background Story\n\n${data.background}\n\n---\n\n`;
  if (data.shortStory) combined += `## Short Story\n\n${data.shortStory}\n\n---\n\n`;
  if (data.gurps) combined += `## GURPS Sheet\n\n${data.gurps}\n\n---\n\n`;
  if (data.dnd) combined += `## D&D Sheet\n\n${data.dnd}\n\n`;

  return combined;
};
