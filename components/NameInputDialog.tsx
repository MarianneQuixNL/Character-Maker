
import React, { useState } from 'react';

interface Props {
  isOpen: boolean;
  onConfirm: (name: string) => void;
  onCancel: () => void;
  originalName: string;
}

const FIRST_NAMES = ["Aeliana", "Thorne", "Caelum", "Lyra", "Darian", "Elara", "Finnian", "Isolde", "Kael", "Mira", "Orion", "Seraphina", "Varian", "Wynne", "Xander", "Zara", "Bram", "Nyx", "Rowan", "Sage"];
const LAST_NAMES = ["Blackwood", "Stormrider", "Moonwhisper", "Ironheart", "Crowley", "Whitethorn", "Dusk", "Frost", "Hawthorne", "Nightingale", "Rivera", "Shadowend", "Starling", "Vale", "Winter", "Ash", "Ember", "Rain", "Swift", "Wilder"];

const NameInputDialog: React.FC<Props> = ({ isOpen, onConfirm, onCancel, originalName }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  if (!isOpen) return null;

  const handleRandom = () => {
    const randomFirst = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
    const randomLast = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
    setFirstName(randomFirst);
    setLastName(randomLast);
  };

  const handleConfirm = () => {
    const full = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (full) onConfirm(full);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
      <div className="bg-[#1e1b26] w-[500px] max-w-[90vw] rounded-lg shadow-2xl flex flex-col border border-[#4b455e] p-6">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h2 className="text-xl font-bold text-violet-300 mb-1">Name Required</h2>
                <p className="text-gray-400 text-xs">
                    Original File: <span className="font-mono text-gray-500">{originalName}</span>
                </p>
            </div>
            <button 
                onClick={onCancel}
                className="text-red-400 hover:text-red-300 font-bold text-xl"
            >
                ✕
            </button>
        </div>
        
        <p className="text-gray-300 text-sm mb-6">
          The AI could not identify a valid name from the filename or the image text. 
          Please provide a name to proceed.
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">First Name</label>
                <input 
                    type="text" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Jane"
                    className="bg-[#2d2a3b] border border-[#4b455e] rounded p-3 text-white focus:border-violet-500 focus:outline-none"
                    autoFocus
                />
            </div>
            <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Last Name</label>
                <input 
                    type="text" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Doe"
                    className="bg-[#2d2a3b] border border-[#4b455e] rounded p-3 text-white focus:border-violet-500 focus:outline-none"
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') handleConfirm();
                    }}
                />
            </div>
        </div>

        <div className="flex justify-between gap-3 items-center">
          <button 
            onClick={handleRandom}
            className="px-4 py-2 rounded border border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white text-sm font-medium transition-colors"
          >
            🎲 Random Name
          </button>
          
          <div className="flex gap-2">
            <button 
                onClick={onCancel}
                className="px-4 py-2 rounded border border-red-900 text-red-400 hover:bg-red-900/20 text-sm font-medium transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleConfirm}
                disabled={!firstName.trim()}
                className="px-6 py-2 rounded bg-violet-600 text-white font-bold hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg"
            >
                Set Name
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NameInputDialog;
