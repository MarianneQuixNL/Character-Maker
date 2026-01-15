import React from 'react';
import TreeView from './TreeView';
import { REFERENCE_DATA } from '../constants/treeData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const ReferenceDialog: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm">
      <div className="bg-[#1e1b26] w-[95vw] h-[95vh] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-[#4b455e]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#15131d] border-b border-[#4b455e]">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-200">Reference Data</h2>
            <button 
              onClick={onClose}
              className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-1 rounded shadow-sm text-sm font-semibold border border-violet-500"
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

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-[#2d2a3b]">
            <h3 className="text-sm text-violet-300 mb-4 uppercase tracking-wide font-bold">Data Hierarchy</h3>
            <div className="border border-[#4b455e] rounded p-4 shadow-inner bg-white h-full overflow-auto text-gray-800">
                <TreeView data={REFERENCE_DATA} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default ReferenceDialog;