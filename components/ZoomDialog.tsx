
import React, { useState, useEffect, useRef } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string | null;
}

const ZoomDialog: React.FC<Props> = ({ isOpen, onClose, imageUrl }) => {
  const [scale, setScale] = useState<number>(1);
  const [mode, setMode] = useState<'fit' | 'manual'>('fit');
  const [imgDims, setImgDims] = useState<{ w: number; h: number } | null>(null);
  
  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [scrollStart, setScrollStart] = useState({ left: 0, top: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  // Reset when opening new image
  useEffect(() => {
    if (isOpen) {
      setMode('fit');
      setScale(1);
    }
  }, [isOpen, imageUrl]);

  // Mouse Wheel Zoom Handler
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = -Math.sign(e.deltaY) * 0.1; // 10% increments
    const newScale = scale + delta;
    updateScale(newScale);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setImgDims({ w: naturalWidth, h: naturalHeight });
    if (mode === 'fit') fitImage(naturalWidth, naturalHeight);
  };

  const fitImage = (w: number, h: number) => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    
    // Calculate ratios (subtract padding)
    const ratioW = (clientWidth - 40) / w;
    const ratioH = (clientHeight - 40) / h;
    const newScale = Math.min(ratioW, ratioH, 1); 
    
    setScale(newScale);
    setMode('fit');
  };

  const updateScale = (newScale: number) => {
    const clamped = Math.min(Math.max(newScale, 0.05), 10); // 5% to 1000%
    setScale(clamped);
    setMode('manual');
  };

  // Drag Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setScrollStart({ 
        left: containerRef.current.scrollLeft, 
        top: containerRef.current.scrollTop 
    });
    // Change cursor style via class in render
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    e.preventDefault();
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    containerRef.current.scrollLeft = scrollStart.left - dx;
    containerRef.current.scrollTop = scrollStart.top - dy;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  if (!isOpen || !imageUrl) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-90 backdrop-blur-sm">
      <div className="bg-[#1e1b26] w-[95vw] h-[95vh] rounded-lg shadow-2xl flex flex-col overflow-hidden border border-[#4b455e]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#15131d] border-b border-[#4b455e] shrink-0 select-none">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold text-gray-200">Image Viewer</h2>
            
            {/* Controls */}
            <div className="flex items-center gap-2 ml-8 bg-[#2d2a3b] p-1 rounded border border-[#4b455e]">
              <button 
                onClick={() => updateScale(scale - 0.1)} 
                className="w-8 h-8 flex items-center justify-center bg-[#4b455e] hover:bg-[#5b5570] text-white rounded font-bold"
                title="Zoom Out"
              >
                -
              </button>
              
              <span className="w-16 text-center text-sm font-mono text-violet-300">
                {Math.round(scale * 100)}%
              </span>
              
              <button 
                onClick={() => updateScale(scale + 0.1)} 
                className="w-8 h-8 flex items-center justify-center bg-[#4b455e] hover:bg-[#5b5570] text-white rounded font-bold"
                title="Zoom In"
              >
                +
              </button>
              
              <div className="w-px h-6 bg-gray-600 mx-1"></div>
              
              <button 
                onClick={() => { setScale(1); setMode('manual'); }}
                className={`px-3 py-1 text-xs font-bold rounded transition-colors ${mode === 'manual' && scale === 1 ? 'bg-violet-600 text-white' : 'bg-[#4b455e] hover:bg-[#5b5570] text-gray-300'}`}
              >
                1:1
              </button>
              
              <button 
                onClick={() => imgDims && fitImage(imgDims.w, imgDims.h)}
                className={`px-3 py-1 text-xs font-bold rounded transition-colors ${mode === 'fit' ? 'bg-violet-600 text-white' : 'bg-[#4b455e] hover:bg-[#5b5570] text-gray-300'}`}
              >
                Fit
              </button>
            </div>
            <span className="text-xs text-gray-500 ml-4 hidden sm:inline-block">
                (Scroll to Zoom, Drag to Pan)
            </span>
          </div>
          
          <button 
            onClick={onClose}
            className="text-red-400 hover:text-red-300 font-bold text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Image Container */}
        <div 
          ref={containerRef} 
          className={`flex-1 overflow-auto bg-[#0f0e13] relative flex p-4 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {/* 
            Wrapper to ensure centering when scale is small.
            Pointer events on image should be none to prevent native drag behavior interfering with our pan.
          */}
          <div 
             className="m-auto transition-transform duration-75 ease-linear origin-center"
             style={{
               width: imgDims ? imgDims.w * scale : 'auto',
               height: imgDims ? imgDims.h * scale : 'auto'
             }}
          >
            <img 
              src={imageUrl} 
              alt="Zoom Preview" 
              className="w-full h-full object-contain pointer-events-none select-none"
              onLoad={handleImageLoad}
              draggable={false}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

export default ZoomDialog;
