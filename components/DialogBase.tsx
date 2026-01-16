
import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  isNested?: boolean;
}

const DialogBase: React.FC<Props> = ({ isOpen, onClose, title, children, footer, isNested = false }) => {
  if (!isOpen) return null;

  const width = isNested ? '90vw' : '95vw';
  const height = isNested ? '90vh' : '95vh';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-75 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div 
        className="bg-[#1e1b26] rounded-xl shadow-2xl flex flex-col relative overflow-hidden border-2 border-[#4b455e]"
        style={{ width, height }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#15131d] border-b-2 border-[#4b455e] shrink-0">
          <h2 className="text-2xl font-black text-violet-100 tracking-tighter uppercase truncate mr-8">{title}</h2>
          <div className="flex items-center gap-4">
            {/* OK Button - Green Checkmark */}
            <button 
              onClick={onClose}
              className="w-12 h-12 flex items-center justify-center rounded-lg bg-green-600 hover:bg-green-500 text-white transition-all shadow-xl border-b-4 border-green-800 active:border-b-0 active:translate-y-1"
              title="OK"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </button>
            {/* Cancel Button - Red Cross */}
            <button 
              onClick={onClose}
              className="w-12 h-12 flex items-center justify-center rounded-lg bg-red-600 hover:bg-red-500 text-white transition-all shadow-xl border-b-4 border-red-800 active:border-b-0 active:translate-y-1"
              title="Cancel"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto bg-[#1e1b26] relative">
          {children}
        </div>

        {/* Footer Area */}
        {footer && (
          <div className="px-6 py-4 bg-[#2d2a3b] border-t-2 border-[#4b455e] shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default DialogBase;
