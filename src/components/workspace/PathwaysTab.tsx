import React, { useState, useEffect } from 'react';
import { 
  Network, 
  Sparkles, 
  Database, 
  ExternalLink, 
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Info,
  Layers,
  Search
} from 'lucide-react';
import { AnalysisState, EnrichrPathway } from '../../types';
import { queryEnrichrWithStatus } from '../../services/enrichrService';
import { PathwayNetworkGraph } from '../PathwayNetworkGraph';
import { HelpTooltip } from '../HelpTooltip';

interface PathwaysTabProps {
  state: AnalysisState;
  onUpdateState: (updates: Partial<AnalysisState>) => void;
  onOpenGeneModal: (symbol: string) => void;
  myPathwayGenes: string[];
}

export const PathwaysTab: React.FC<PathwaysTabProps> = ({
  state,
  onUpdateState,
  onOpenGeneModal,
  myPathwayGenes
}) => {
  const [topGeneCount, setTopGeneCount] = useState<number>(state.topShapCount || 25);
  const [selectedDb, setSelectedDb] = useState<'GO Biological Process 2023' | 'KEGG 2021 Human' | 'Reactome 2022'>(
    state.selectedDatabase || 'KEGG 2021 Human'
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasEnrichrConsent, setHasEnrichrConsent] = useState<boolean>(false);
  const [enrichrError, setEnrichrError] = useState<string | null>(null);
  const [selectedPathway, setSelectedPathway] = useState<EnrichrPathway | null>(state.pathways[0] || null);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [pathwaySearch, setPathwaySearch] = useState<string>('');

  const activeGenes = myPathwayGenes.length > 0
    ? myPathwayGenes
    : state.globalShap.slice(0, topGeneCount).map(g => g.geneSymbol);

  const handleRunEnrichment = async () => {
    if (activeGenes.length === 0) return;
    if (!hasEnrichrConsent) {
      setEnrichrError('Please confirm external gene-list transmission consent below before querying Enrichr.');
      return;
    }
    setIsLoading(true);
    setEnrichrError(null);

    try {
      const result = await queryEnrichrWithStatus(activeGenes, selectedDb, hasEnrichrConsent);
      if (result.status === 'live') {
        onUpdateState({
          enrichrStatus: 'complete',
          topShapCount: topGeneCount,
          selectedDatabase: selectedDb,
          pathways: result.pathways
        });
        setSelectedPathway(result.pathways[0] || null);
      } else {
        // Never retain stale p-values or fake fallback statistics on failure
        onUpdateState({
          enrichrStatus: 'idle',
          pathways: []
        });
        setSelectedPathway(null);
        setEnrichrError(result.errorMessage || 'Enrichr API request failed.');
      }
    } catch (err: any) {
      onUpdateState({ enrichrStatus: 'idle', pathways: [] });
      setSelectedPathway(null);
      setEnrichrError(err?.message || 'Enrichr API request failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPathways = state.pathways.filter(p =>
    p.pathwayName.toLowerCase().includes(pathwaySearch.toLowerCase()) ||
    p.overlappingGenes.some(g => g.toLowerCase().includes(pathwaySearch.toLowerCase()))
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="border-b border-[#D6C2AD] pb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#38251E]">What biological pathways are enriched in these genes?</h1>
          <HelpTooltip term="pathway" />
        </div>
        <p className="text-xs text-[#795C4A] mt-1">
          Top SHAP model-driving genes are mapped against KEGG, Reactome, and GO biological processes using Enrichr Fisher&apos;s exact test.
        </p>
      </div>

      {/* Interactive Pathway Network Connection Graph */}
      <PathwayNetworkGraph
        topGenes={activeGenes}
        pathways={state.pathways}
        onOpenGeneModal={onOpenGeneModal}
      />

      {/* External Data-Sharing Consent & Query Parameters Box */}
      <div className="bg-[#FBF8F2] p-6 rounded-2xl border border-[#D6C2AD] shadow-sm space-y-4">
        <div className="rounded-xl border border-[#B79A70]/50 bg-[#F5EFE6] p-4 space-y-2">
          <p className="text-xs font-bold text-[#38251E]">
            External Pathway Query Disclosure (Ma&apos;ayan Lab Enrichr API)
          </p>
          <p className="text-[11px] text-[#52382C] leading-relaxed">
            Running live enrichment transmits <strong>only the {activeGenes.length} derived gene symbols</strong> ({activeGenes.slice(0, 6).join(', ')}…) to <span className="font-mono">maayanlab.cloud/Enrichr</span>. Sample IDs, diagnosis labels, and expression matrices are <strong>never transmitted</strong>. If you decline, no external data is sent.
          </p>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#38251E] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={hasEnrichrConsent}
              onChange={(e) => {
                setHasEnrichrConsent(e.target.checked);
                if (!e.target.checked) {
                  setEnrichrError(null);
                }
              }}
              className="rounded border-[#B79A70] text-[#52382C] focus:ring-[#795C4A]"
            />
            <span>I consent to transmitting the derived gene symbol list to Enrichr (maayanlab.cloud)</span>
          </label>
        </div>

        {enrichrError && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900">
            <strong>Enrichment Unavailable:</strong> {enrichrError}
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#38251E] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#795C4A]" />
              <span>Enrichr Biological Pathway Query</span>
            </h3>
            <p className="text-xs text-[#795C4A]">
              Evaluating {activeGenes.length} biomarker genes against {selectedDb}.
            </p>
          </div>

          <button
            onClick={handleRunEnrichment}
            disabled={isLoading || !hasEnrichrConsent}
            className="px-5 py-2.5 bg-[#38251E] hover:bg-[#52382C] text-[#FBF8F2] rounded-xl text-xs font-bold shadow-sm transition-all disabled:opacity-45 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Searching pathways...</span>
              </>
            ) : (
              <>
                <Network className="w-4 h-4" />
                <span>Search Biological Pathways</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5EFE6] border border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-mono uppercase text-[#795C4A] mb-1">
              Input Gene Source ({activeGenes.length} genes)
            </label>
            <div className="flex items-center gap-2">
              {[10, 25, 50].map((num) => (
                <button
                  key={num}
                  onClick={() => setTopGeneCount(num)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                    topGeneCount === num && myPathwayGenes.length === 0
                      ? 'bg-navy-950 text-white'
                      : 'bg-[#FBF8F2] text-[#52382C] border border-[#B79A70] hover:bg-[#EFE4D6]'
                  }`}
                >
                  Top {num} SHAP
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-[#795C4A] mb-1">
              Target Pathway Library
            </label>
            <select
              value={selectedDb}
              onChange={(e) => setSelectedDb(e.target.value as any)}
              className="w-full p-2 border border-[#B79A70] rounded-lg text-xs bg-[#FBF8F2] font-medium"
            >
              <option value="KEGG 2021 Human">KEGG 2021 Human (Canonical Pathways)</option>
              <option value="Reactome 2022">Reactome 2022 (Molecular Reactions)</option>
              <option value="GO Biological Process 2023">GO Biological Process 2023</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Pathway Cards Grid */}
      {state.pathways.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Cards List */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#38251E]">Enriched Pathways Overview</h3>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#A58A76] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search pathway or gene..."
                  value={pathwaySearch}
                  onChange={(e) => setPathwaySearch(e.target.value)}
                  className="text-xs pl-8 pr-3 py-1 border border-[#D6C2AD] rounded-lg font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredPathways.map((path) => {
                const isSelected = selectedPathway?.pathwayName === path.pathwayName;
                return (
                  <div
                    key={path.pathwayName}
                    onClick={() => setSelectedPathway(path)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/40 shadow-sm ring-1 ring-emerald-500/20'
                        : 'border-[#D6C2AD] hover:border-[#B79A70] bg-[#FBF8F2]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-[#A58A76]">RANK #{path.rank}</span>
                        <h4 className="text-base font-bold text-[#38251E] leading-snug">{path.pathwayName}</h4>
                      </div>

                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full font-mono shrink-0">
                        Score: {path.combinedScore}
                      </span>
                    </div>

                    {/* Overlapping Genes List */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {path.overlappingGenes.map(gene => (
                        <span key={gene} className="px-2 py-0.5 bg-[#FBF8F2] border border-[#D6C2AD] rounded text-[10px] font-mono font-bold text-[#38251E]">
                          {gene}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Pathway Detail View */}
          <div className="bg-[#FBF8F2] p-6 rounded-2xl border border-[#D6C2AD] shadow-sm space-y-6 self-start sticky top-[80px]">
            <h3 className="text-sm font-bold text-[#38251E] border-b border-slate-100 pb-3">
              Pathway Detail Inspector
            </h3>

            {selectedPathway ? (
              <div className="space-y-5 text-xs">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#A58A76] block">Enriched Biological Pathway</span>
                  <h4 className="font-bold text-[#38251E] text-sm">{selectedPathway.pathwayName}</h4>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#D6C2AD] space-y-1">
                  <strong className="text-[10px] font-mono uppercase text-[#A58A76] block">Biological Interpretation</strong>
                  <p className="text-[#52382C] leading-relaxed">
                    Multiple top SHAP-weighted biomarker genes converge on this specific cascade (microglial phagocytosis, amyloid-beta processing, or neuroinflammatory response).
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#38251E] block">Genes involved in this pathway:</span>
                  <div className="space-y-1">
                    {selectedPathway.overlappingGenes.map(gene => (
                      <div
                        key={gene}
                        onClick={() => onOpenGeneModal(gene)}
                        className="p-2 rounded-lg bg-[#F5EFE6] border border-[#D6C2AD] hover:border-cyan-500 font-mono font-bold text-[#38251E] flex justify-between items-center cursor-pointer transition-colors"
                      >
                        <span>{gene}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#A58A76]" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expandable Technical Statistics */}
                <div className="pt-2">
                  <button
                    onClick={() => setShowStats(!showStats)}
                    className="text-[11px] text-[#795C4A] hover:text-[#38251E] font-medium inline-flex items-center gap-1 font-mono"
                  >
                    <span>{showStats ? 'Hide Fisher exact test stats' : 'Show Fisher exact test stats'}</span>
                    {showStats ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {showStats && (
                    <div className="p-3 bg-[#F5EFE6] rounded-lg border border-[#D6C2AD] font-mono text-[10px] space-y-1 mt-2">
                      <div>Raw P-value: {selectedPathway.pValue.toExponential(3)}</div>
                      <div>FDR Adjusted P-value: {selectedPathway.adjustedPValue.toExponential(3)}</div>
                      <div>Combined Score: {selectedPathway.combinedScore}</div>
                      <div>Total Pathway Genes: {selectedPathway.totalPathwayGenes}</div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#A58A76]">Select a pathway card to view details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
