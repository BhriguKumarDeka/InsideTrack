import React from 'react';
import { TrendingUp } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#09090b]/80 backdrop-blur-md border-b border-white/[0.02] py-3">
      <div className="max-w-[1100px] mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-sans font-bold text-sm tracking-tight text-white">
          <span className="text-[#22c55e] flex items-center">
            <TrendingUp size={16} />
          </span>
          <span>InsideTrack</span>
          <span className="text-[10px] uppercase tracking-wider bg-white/[0.05] text-white/50 px-2 py-0.5 rounded-full font-medium">
            AI
          </span>
        </div>
      </div>
    </header>
  );
}
