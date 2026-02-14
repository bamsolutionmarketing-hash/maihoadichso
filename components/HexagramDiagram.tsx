
import React from 'react';
import { NapGiapEntry } from '../types';
import { ELEMENT_COLORS } from '../constants';
// Fix: Import getLucThan from utils/calculations
import { getLucThan } from '../utils/calculations';

interface HexagramDiagramProps {
  lines: number[];
  movingLine?: number;
  movingLines?: number[];
  napGiap?: NapGiapEntry[];
  palaceElement?: string;
  title: string;
  isChanged?: boolean;
}

const HexagramDiagram: React.FC<HexagramDiagramProps> = ({
  lines,
  movingLine,
  movingLines,
  napGiap,
  palaceElement,
  title,
  isChanged,
}) => {
  const allMoving = movingLines || (movingLine ? [movingLine] : []);
  
  const LUC_THAN_COLORS: Record<string, string> = {
    'Phụ Mẫu': '#a78bfa',
    'Huynh Đệ': '#60a5fa',
    'Tử Tôn': '#34d399',
    'Thê Tài': '#fbbf24',
    'Quan Quỷ': '#f87171'
  };

  return (
    <div className="text-center">
      <div className="text-[11px] text-[#a09080] mb-3 tracking-widest uppercase font-semibold whitespace-pre-line leading-relaxed">
        {title}
      </div>
      <div className="flex flex-col-reverse items-center gap-1.5">
        {lines.map((line, i) => {
          const isMoving = !isChanged && allMoving.includes(i + 1);
          const nap = napGiap ? napGiap[i] : null;
          const lucThan = (nap && palaceElement) ? getLucThan(nap.nh, palaceElement) : '';
          
          return (
            <div key={i} className="flex items-center gap-3 w-full justify-center group">
              {nap && (
                <div 
                  className="w-16 text-right text-[10px] font-medium" 
                  style={{ color: LUC_THAN_COLORS[lucThan] || '#888' }}
                >
                  {lucThan}
                </div>
              )}
              
              <div className="flex gap-2 w-16 justify-center relative py-1">
                {line === 1 ? (
                  <div 
                    className={`h-2 rounded-[2px] w-full transition-all duration-500 ${isMoving ? 'bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.6)]' : 'bg-[#d4a574]'}`} 
                  />
                ) : (
                  <React.Fragment>
                    <div className={`h-2 rounded-[2px] w-1/2 transition-all duration-500 ${isMoving ? 'bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.6)]' : 'bg-[#d4a574]'}`} />
                    <div className={`h-2 rounded-[2px] w-1/2 transition-all duration-500 ${isMoving ? 'bg-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.6)]' : 'bg-[#d4a574]'}`} />
                  </React.Fragment>
                )}
                {isMoving && (
                  <div className="absolute -right-6 top-0 text-[10px] text-yellow-400 animate-pulse font-bold">
                    ◯
                  </div>
                )}
              </div>
              
              {nap && (
                <div 
                  className="w-20 text-left text-[9px] font-bold" 
                  style={{ color: ELEMENT_COLORS[nap.nh] || '#888' }}
                >
                  {nap.can}{nap.dc} {nap.nh}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HexagramDiagram;
