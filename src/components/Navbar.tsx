import React, { useState } from 'react';
import { Dna, Play, Database, ArrowRight, Search, Brain } from 'lucide-react';
import { AnalysisState } from '../types';

export type AppView = 'landing' | 'brain-atlas' | 'workspace';

interface NavbarProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  onSelectNCBIDataset: (accessionId: string) => void;
  state: AnalysisState;
  onSearchSubmit?: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onSelectNCBIDataset,
  state,
  onSearchSubmit
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      if (onSearchSubmit) {
        onSearchSubmit(searchQuery.trim());
      }
      if (currentView !== 'workspace') {
        handleNavigate('workspace');
      }
    }
  };

  const isLightHeader = currentView === 'workspace' || currentView === 'brain-atlas';

  return (
    <header
      className={`sticky top-[33px] z-40 px-4 sm:px-6 lg:px-8 py-2.5 transition-colors border-b ${
        isLightHeader
          ? 'bg-[#FBF8F2] border-[#D6C2AD] text-[#38251E] shadow-2xs'
          : 'bg-[#38251E] border-[#52382C] text-[#FBF8F2] shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand Logo & RUO Tag */}
        <div
          onClick={() => handleNavigate('landing')}
          className="flex items-center gap-3 cursor-pointer shrink-0 group"
        >
          <div
            className={`p-2 rounded-xl border transition-colors ${
              isLightHeader
                ? 'bg-[#EFE4D6] border-[#D6C2AD] text-[#52382C]'
                : 'bg-[#52382C] border-[#795C4A] text-[#F5EFE6]'
            }`}
          >
            <Dna className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-base font-bold tracking-tight block leading-none ${isLightHeader ? 'text-[#38251E]' : 'text-[#FBF8F2]'}`}>
                NeuroLens
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                  isLightHeader
                    ? 'bg-[#F5EFE6] border-[#D6C2AD] text-[#52382C]'
                    : 'bg-[#52382C] border-[#B79A70]/40 text-[#D6C2AD]'
                }`}
              >
                RUO Platform
              </span>
            </div>
            <span className={`text-[10px] font-mono hidden sm:block ${isLightHeader ? 'text-[#795C4A]' : 'text-[#D6C2AD]'}`}>
              Alzheimer&apos;s Gene &amp; Docking Platform
            </span>
          </div>
        </div>

        {/* Search Tool Bar */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${isLightHeader ? 'text-[#795C4A]' : 'text-[#D6C2AD]'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search gene symbol (e.g. APOE, BACE1, APP) or ask a question..."
            className={`w-full text-xs pl-8 pr-3 py-1.5 rounded-xl border transition-all focus:outline-none ${
              isLightHeader
                ? 'bg-[#F5EFE6] border-[#D6C2AD] text-[#38251E] placeholder:text-[#A58A76] focus:bg-[#FBF8F2] focus:border-[#795C4A]'
                : 'bg-[#241A16]/50 border-[#795C4A]/60 text-[#FBF8F2] placeholder:text-[#D6C2AD]/70 focus:bg-[#241A16]/80 focus:border-[#B79A70]'
            }`}
          />
        </div>

        {/* Center Pill: Active NCBI Dataset Selector Dropdown */}
        <div
          className={`hidden xl:flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-mono border shrink-0 ${
            isLightHeader
              ? 'bg-[#F5EFE6] border-[#D6C2AD] text-[#52382C]'
              : 'bg-[#241A16]/40 border-[#795C4A]/50 text-[#F5EFE6]'
          }`}
        >
          <Database className={`w-3.5 h-3.5 ${isLightHeader ? 'text-[#795C4A]' : 'text-[#B79A70]'}`} />
          <span className="font-semibold">NCBI Dataset:</span>
          <select
            value={state.datasetMeta.accessionId}
            onChange={(e) => onSelectNCBIDataset(e.target.value)}
            className={`font-bold text-xs p-1 rounded border cursor-pointer ${
              isLightHeader
                ? 'bg-[#FBF8F2] text-[#38251E] border-[#D6C2AD]'
                : 'bg-[#38251E] text-[#FBF8F2] border-[#795C4A]'
            }`}
          >
            <option value="GSE63063">GSE63063 (Blood PBMCs - 100 samples)</option>
            <option value="GSE1297">GSE1297 (Hippocampus - 31 samples)</option>
            <option value="GSE5281">GSE5281 (Entorhinal Cortex - 161 samples)</option>
          </select>
        </div>

        {/* Right Navigation — Brain Atlas + Open Workbench / Back to Landing */}
        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          <button
            onClick={() => handleNavigate('brain-atlas')}
            className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold border transition-colors cursor-pointer ${
              currentView === 'brain-atlas'
                ? 'bg-[#38251E] text-[#FBF8F2] border-[#38251E]'
                : isLightHeader
                ? 'bg-[#F5EFE6] border-[#D6C2AD] text-[#52382C] hover:bg-[#EFE4D6]'
                : 'bg-[#52382C] border-[#795C4A] text-[#F5EFE6] hover:bg-[#795C4A]'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Brain Atlas</span>
            {currentView === 'brain-atlas' && (
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-[#B79A70]" aria-hidden="true" />
            )}
          </button>

          {currentView !== 'workspace' ? (
            <button
              onClick={() => {
                onSelectNCBIDataset(state.datasetMeta.accessionId);
                handleNavigate('workspace');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold transition-all shadow-sm cursor-pointer ${
                isLightHeader
                  ? 'bg-[#52382C] text-[#FBF8F2] hover:bg-[#38251E]'
                  : 'bg-[#F5EFE6] text-[#38251E] hover:bg-[#FBF8F2]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Open Workbench</span>
            </button>
          ) : (
            <button
              onClick={() => handleNavigate('landing')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold border transition-all bg-[#F5EFE6] border-[#D6C2AD] text-[#52382C] hover:bg-[#EFE4D6] cursor-pointer"
            >
              <span>Back to Landing</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#795C4A]" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
