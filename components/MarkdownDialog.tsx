import React, { useEffect, useState } from 'react';
import { printMarkdown, renderMarkdown } from '../utils/markdown.utils';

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
      <div className="bg-[#1e1b26] w-[95vw] h-[95vh] rounded-lg shadow-2xl flex flex-col relative overflow-hidden border border-[#4b455e]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#15131d] border-b border-[#4b455e]">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-200">{title}</h2>
            <button 
              onClick={onClose}
              className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-1 rounded shadow-sm text-sm font-semibold transition-colors border border-violet-500"
            >
              OK
            </button>
          </div>
          <button 
            onClick={onClose}
            className="text-red-400 hover:text-red-300 font-bold text-xl"
          >
            ✕
          </button>
        </div>

        {/* Content - Forced White Background for MD */}
        <div className="flex-1 overflow-auto p-8 bg-white">
          <div 
            className="markdown-body max-w-4xl mx-auto"
            dangerouslySetInnerHTML={{ __html: htmlContent }} 
          />
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-[#2d2a3b] border-t border-[#4b455e] flex justify-end gap-3">
            <button 
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded text-white font-medium border border-gray-500"
              onClick={() => {
                const blob = new Blob([content], { type: 'text/markdown' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${title.replace(/\s+/g, '_').toLowerCase()}.md`;
                a.click();
              }}
            >
              Download
            </button>
            <button 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-medium border border-blue-500"
              onClick={() => printMarkdown(htmlContent)}
            >
              Print
            </button>
        </div>
      </div>
    </div>
  );
};

export default MarkdownDialog;