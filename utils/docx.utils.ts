
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  HeadingLevel, 
  ImageRun, 
  AlignmentType, 
  Table, 
  TableRow, 
  TableCell, 
  WidthType, 
  Header, 
  Footer, 
  PageNumber, 
  VerticalAlign,
  BorderStyle
} from 'docx';
import { CharacterData } from '../types';

const MARGIN = 850; // 15mm in twips
const A4_WIDTH = 11906;
const A4_HEIGHT = 16838;
const CONTENT_WIDTH_TWIPS = A4_WIDTH - (MARGIN * 2);

/**
 * Aggressively cleans text by removing markdown symbols.
 */
const stripMarkdown = (text: string): string => {
  return text.replace(/(\*\*\*|\*\*|\*|___|__|_)|\*/g, '').trim();
};

/**
 * Parses a line of markdown text and returns an array of TextRun objects.
 */
const parseInlineMarkdown = (text: string): TextRun[] => {
  const result: TextRun[] = [];
  const combinedRegex = /(\*\*\*|___)(.*?)\1|(\*\*|__)(.*?)\3|(\*|_)(.*?)\5/g;
  let match;
  let lastPos = 0;

  while ((match = combinedRegex.exec(text)) !== null) {
    if (match.index > lastPos) {
      result.push(new TextRun(text.substring(lastPos, match.index)));
    }

    const boldItalic = match[2];
    const bold = match[4];
    const italic = match[6];

    if (boldItalic !== undefined) {
      result.push(new TextRun({ text: boldItalic, bold: true, italics: true }));
    } else if (bold !== undefined) {
      result.push(new TextRun({ text: bold, bold: true }));
    } else if (italic !== undefined) {
      result.push(new TextRun({ text: italic, italics: true }));
    }

    lastPos = combinedRegex.lastIndex;
  }

  if (lastPos < text.length) {
    result.push(new TextRun(text.substring(lastPos)));
  }

  return result.length > 0 ? result : [new TextRun(text)];
};

const parseMarkdownToDocx = (content: string): (Paragraph | Table)[] => {
  const lines = content.split('\n');
  const elements: (Paragraph | Table)[] = [];
  let tableRows: TableRow[] = [];
  let isTable = false;

  lines.forEach(line => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('|')) {
      isTable = true;
      if (trimmed.includes('---')) return;
      
      const cells = trimmed.split('|').filter((c, i, a) => i > 0 && i < a.length - 1).map(c => c.trim());
      if (cells.length === 0) return;

      tableRows.push(new TableRow({
        children: cells.map(text => new TableCell({
          children: [new Paragraph({ 
            children: parseInlineMarkdown(text),
            spacing: { before: 80, after: 80 } 
          })],
          verticalAlign: VerticalAlign.CENTER,
          borders: {
            top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
            bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
            left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
            right: { style: BorderStyle.SINGLE, size: 1, color: "000000" }
          }
        }))
      }));
    } else {
      if (isTable && tableRows.length > 0) {
        elements.push(new Table({ 
          rows: tableRows, 
          width: { size: 100, type: WidthType.PERCENTAGE }
        }));
        tableRows = [];
        isTable = false;
      }

      if (!trimmed) return;

      if (trimmed.startsWith('#')) {
        const lv = (trimmed.match(/^#+/) || ['#'])[0].length;
        // Strip markdown from header text
        const text = stripMarkdown(trimmed.replace(/^#+\s*/, ''));
        const heading = lv === 1 ? HeadingLevel.HEADING_1 : lv === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
        
        elements.push(new Paragraph({ 
          text: text, 
          heading: heading, 
          spacing: { before: 300, after: 150 } 
        }));
      } 
      else if (trimmed.match(/^[-*•]/)) {
        // AI sometimes adds trailing stars like "Title*", strip those.
        const cleanText = stripMarkdown(trimmed.replace(/^[-*•]\s*/, ''));
        elements.push(new Paragraph({ 
          children: parseInlineMarkdown(cleanText),
          bullet: { level: 0 }, 
          spacing: { after: 100 } 
        }));
      } 
      else {
        elements.push(new Paragraph({ 
          children: parseInlineMarkdown(trimmed),
          spacing: { after: 120 } 
        }));
      }
    }
  });

  if (isTable && tableRows.length > 0) {
    elements.push(new Table({ 
      rows: tableRows, 
      width: { size: 100, type: WidthType.PERCENTAGE }
    }));
  }

  return elements;
};

export const generateCharacterDocx = async (data: CharacterData, name: string, imageBase64?: string): Promise<Blob> => {
  const genderMatch = data.personal?.match(/Gender:\s*([^\n]+)/i);
  const gender = genderMatch ? genderMatch[1].trim() : "Unknown";
  
  const pageHeader = new Header({ 
    children: [
      new Paragraph({ 
        children: [
          new TextRun({ text: `Character Dossier: ${name}`, bold: true }), 
          new TextRun({ text: `\tGender: ${gender}`, bold: true })
        ], 
        tabStops: [{ type: "right", position: CONTENT_WIDTH_TWIPS }], 
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" } }, 
        spacing: { after: 200 } 
      })
    ] 
  });

  const pageFooter = new Footer({ 
    children: [
      new Paragraph({ 
        alignment: AlignmentType.CENTER, 
        children: [
          new TextRun("Page "), 
          new TextRun({ children: [PageNumber.CURRENT] }), 
          new TextRun(" of "), 
          new TextRun({ children: [PageNumber.TOTAL_PAGES] })
        ], 
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: "000000" } }, 
        spacing: { before: 200 } 
      })
    ] 
  });

  const children: any[] = [
    new Paragraph({ 
      text: stripMarkdown(name), 
      heading: HeadingLevel.TITLE, 
      alignment: AlignmentType.CENTER, 
      spacing: { before: 800, after: 400 } 
    })
  ];

  if (imageBase64) {
    try {
      const res = await fetch(imageBase64);
      const buf = await res.arrayBuffer();
      const img = new Image();
      await new Promise((resolve) => {
        img.onload = resolve;
        img.src = imageBase64;
      });
      const maxWidth = 650; 
      const scale = maxWidth / img.width;
      children.push(new Paragraph({ 
        children: [new ImageRun({ data: buf, transformation: { width: maxWidth, height: img.height * scale } })], 
        alignment: AlignmentType.CENTER, 
        spacing: { after: 400 } 
      }));
    } catch (e) {
      console.error(e);
    }
  }

  const sections = [
    { t: "Personal Details", c: data.personal },
    { t: "Clothing & Equipment", c: data.clothing },
    { t: "Background Story", c: data.background },
    { t: "Short Story", c: data.shortStory },
    { t: "GURPS Character Sheet", c: data.gurps },
    { t: "D&D Character Sheet", c: data.dnd }
  ];

  sections.forEach(s => {
    if (s.c) {
      children.push(new Paragraph({ text: "", pageBreakBefore: true }));
      children.push(new Paragraph({ 
        text: s.t, 
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 300, after: 150 }
      }));
      children.push(...parseMarkdownToDocx(s.c));
    }
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
          size: { width: A4_WIDTH, height: A4_HEIGHT }
        }
      },
      headers: { default: pageHeader },
      footers: { default: pageFooter },
      children: children,
    }]
  });

  return await Packer.toBlob(doc);
};
