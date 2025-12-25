
import React from 'react';
import { MARKER_PALETTE } from '../constants';

export const ColorPalette: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <i className="fas fa-palette text-indigo-500"></i>
        24-Marker Reference
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {MARKER_PALETTE.map((marker) => (
          <div 
            key={marker.id}
            className="flex flex-col items-center group"
          >
            <div 
              className="w-12 h-12 rounded-full shadow-inner border border-slate-100 flex items-center justify-center text-sm font-bold transition-transform group-hover:scale-110"
              style={{ backgroundColor: marker.hex, color: marker.textColor }}
            >
              {marker.id}
            </div>
            <span className="text-[10px] mt-1 text-slate-500 text-center font-medium leading-tight">
              {marker.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
