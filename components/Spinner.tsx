import React from 'react';

type SpinnerSize = '24' | '50' | '100' | '200' | '400';
type SpinnerColor = 'white' | 'black' | 'red' | 'green' | 'blue' | 'yellow' | 'violet' | 'brown' | 'orange' | 'rainbow';

interface Props {
  size?: SpinnerSize;
  color?: SpinnerColor;
}

const Spinner: React.FC<Props> = ({ size = '100', color = 'rainbow' }) => {
  const pixelSize = parseInt(size, 10);
  
  // Define stroke colors
  const getColor = (c: SpinnerColor) => {
    switch(c) {
      case 'white': return '#ffffff';
      case 'black': return '#000000';
      case 'red': return '#ef4444';
      case 'green': return '#22c55e';
      case 'blue': return '#3b82f6';
      case 'yellow': return '#eab308';
      case 'violet': return '#8b5cf6';
      case 'brown': return '#78350f';
      case 'orange': return '#f97316';
      case 'rainbow': return 'url(#rainbowGradient)';
      default: return '#22c55e';
    }
  };

  const strokeColor = getColor(color as SpinnerColor);

  return (
    <div className={`flex items-center justify-center ${size === '24' ? 'p-0' : 'p-4'}`}>
      <svg 
        width={pixelSize} 
        height={pixelSize} 
        viewBox="0 0 200 200" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {color === 'rainbow' && (
          <defs>
            <linearGradient id="rainbowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff0000" />
              <stop offset="20%" stopColor="#ff9900" />
              <stop offset="40%" stopColor="#33cc33" />
              <stop offset="60%" stopColor="#3399ff" />
              <stop offset="80%" stopColor="#cc33ff" />
              <stop offset="100%" stopColor="#ff0000" />
            </linearGradient>
          </defs>
        )}
        
        <circle 
          cx="100" 
          cy="100" 
          r="80" 
          fill="none" 
          stroke={strokeColor} 
          strokeWidth="20" 
          strokeLinecap="round"
          strokeDasharray="300" 
          strokeDashoffset="0"
          className="animate-spin origin-center"
        >
          <animateTransform 
            attributeName="transform" 
            type="rotate" 
            from="0 100 100" 
            to="360 100 100" 
            dur="1.5s" 
            repeatCount="indefinite" 
          />
          <animate 
             attributeName="stroke-dashoffset" 
             values="0;300;0" 
             dur="3s" 
             repeatCount="indefinite" 
          />
        </circle>
        
        {/* Ball running in circles effect */}
        <circle cx="100" cy="20" r="15" fill={strokeColor} className="animate-spin origin-center">
             <animateTransform 
                attributeName="transform" 
                type="rotate" 
                from="0 100 100" 
                to="360 100 100" 
                dur="1.5s" 
                repeatCount="indefinite" 
            />
        </circle>
      </svg>
    </div>
  );
};

export default Spinner;