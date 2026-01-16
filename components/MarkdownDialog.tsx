
import React, { useEffect, useState } from 'react';
import { printMarkdown, renderMarkdown } from '../utils/markdown.utils';
import DialogBase from './DialogBase';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string; // Markdown content
}

const MarkdownDialog: React.FC<Props> = ({ isOpen, onClose, title, content }) => {
  const [htmlContent, setHtmlContent] = useState('');

  useEffect(() => {
    setHtmlContent(renderMarkdown(content));
  }, [content]);

  return (
    <DialogBase 
      isOpen={isOpen} 
      onClose={onClose} 
      title={title}
      footer={
        <div className="flex justify-end gap-4">
          <button 
            className="px-8 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-white font-black uppercase tracking-widest border-b-4 border-gray-900 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
            onClick={() => {
              const blob = new Blob([content], { type: 'text/markdown' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${title.replace(/\s+/g, '_').toLowerCase()}.md`;
              a.click();
            }}
          >
            Download Markdown
          </button>
          <button 
            className="px-8 py-3 bg-violet-600 hover:bg-violet-500 rounded-lg text-white font-black uppercase tracking-widest border-b-4 border-violet-800 active:border-b-0 active:translate-y-1 transition-all flex items-center gap-2"
            onClick={() => printMarkdown(htmlContent)}
          >
            Print Dossier
          </button>
        </div>
      }
    >
      <div className="p-12 bg-white min-h-full">
        <div 
          className="markdown-body max-w-5xl mx-auto shadow-sm"
          dangerouslySetInnerHTML={{ __html: htmlContent }} 
        />
      </div>
    </DialogBase>
  );
};

export default MarkdownDialog;
