import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const ScientificDisclaimerBanner: React.FC = () => {
  return (
    <div className="bg-[#241A16] text-[#F5EFE6] border-b border-[#52382C] px-4 py-2 text-xs font-mono flex items-center justify-between z-50 sticky top-0">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center w-full flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#38251E] text-[#D6C2AD] font-bold border border-[#B79A70]/40 text-[10px] uppercase">
          <ShieldAlert className="w-3.5 h-3.5 text-[#B79A70]" />
          Research Prototype
        </span>
        <span className="text-[#D6C2AD] text-[11px] font-sans">
          <strong className="text-[#FBF8F2]">For Research Use Only (RUO)</strong> — Molecular signatures and in-silico binding scores are research estimates, not clinical diagnosis.
        </span>
      </div>
    </div>
  );
};
