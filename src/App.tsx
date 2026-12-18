import React, { useState, useEffect, useRef } from 'react';
import { AnalysisState } from './types';
import { ALL_NCBI_DATASETS, GSE63063_DATASET } from './data/ncbiDatasets';
import { trainGBDTWithDetails } from './services/xgboostEngine';
import { calculateSHAPValues } from './services/shapEngine';
import { runEnrichrPathwayAnalysis } from './services/enrichrService';

import { ScientificDisclaimerBanner } from './components/ScientificDisclaimerBanner';
import { Navbar, AppView } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { NeuralTreeLanding } from './components/NeuralTreeLanding';
import BrainScene from './scenes/BrainScene/BrainScene';

import { WorkspaceNav, WorkspaceTab } from './components/workspace/WorkspaceNav';
import { OverviewTab } from './components/workspace/OverviewTab';
import { DatasetTab } from './components/workspace/DatasetTab';
import { AnalyzeTab } from './components/workspace/AnalyzeTab';
import { ExplainTab } from './components/workspace/ExplainTab';
import { PathwaysTab } from './components/workspace/PathwaysTab';
import { DockingTab } from './components/workspace/DockingTab';
import { ResultsTab } from './components/workspace/ResultsTab';
import { DownloadTab } from './components/workspace/DownloadTab';

import { GeneExplorerModal } from './components/modals/GeneExplorerModal';
import { SampleInspectorModal } from './components/modals/SampleInspectorModal';
import { SampleComparisonModal } from './components/modals/SampleComparisonModal';

export function App() {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [collapsedNav, setCollapsedNav] = useState<boolean>(false);
  const [myPathwayGenes, setMyPathwayGenes] = useState<string[]>([]);

  // Selected Inspect & Compare Items
  const [inspectedGene, setInspectedGene] = useState<string | null>(null);
  const [inspectedSampleId, setInspectedSampleId] = useState<string | null>(null);
  const [isSampleComparisonOpen, setIsSampleComparisonOpen] = useState<boolean>(false);

  // Initialize History State for Browser Back Button navigation
  useEffect(() => {
    window.history.replaceState({ view: 'landing' }, '');

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.view) {
        setCurrentView(event.state.view);
      } else {
        setCurrentView('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigateView = (view: AppView) => {
    if (view !== currentView) {
      window.history.pushState({ view }, '');
      setCurrentView(view);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Initialize dataset & ML state
  const [state, setState] = useState<AnalysisState>(() => {
    const ds = GSE63063_DATASET;
    const samples = ds.generateSamples();
    const genes = ds.genes;

    const { metrics, trainedModel } = trainGBDTWithDetails(samples, genes);
    const { globalShap, sampleExplanations } = calculateSHAPValues(samples, genes, trainedModel);

    return {
      datasetMeta: ds.meta,
      samples,
      genes,
      isCustomDataset: false,
      
      preprocessingStatus: 'complete',
      classificationStatus: 'complete',
      shapStatus: 'complete',
      enrichrStatus: 'idle',

      metrics,
      globalShap,
      sampleExplanations,
      pathways: [],

      topShapCount: 25,
      selectedDatabase: 'KEGG 2021 Human',

      selectedGene: null,
      selectedSampleId: null
    };
  });

  // Pathway enrichment is NEVER sent externally without explicit user consent in PathwaysTab.

  const handleUpdateState = (updates: Partial<AnalysisState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  // Train ML model dynamically on any selected NCBI GEO dataset
  const handleSelectNCBIDataset = (accessionId: string) => {
    const ds = ALL_NCBI_DATASETS[accessionId] || GSE63063_DATASET;
    const samples = ds.generateSamples();
    const genes = ds.genes;

    const { metrics, trainedModel } = trainGBDTWithDetails(samples, genes);
    const { globalShap, sampleExplanations } = calculateSHAPValues(samples, genes, trainedModel);

    setState({
      datasetMeta: ds.meta,
      samples,
      genes,
      isCustomDataset: false,
      preprocessingStatus: 'complete',
      classificationStatus: 'complete',
      shapStatus: 'complete',
      enrichrStatus: 'idle',
      metrics,
      globalShap,
      sampleExplanations,
      pathways: [],
      topShapCount: 25,
      selectedDatabase: 'KEGG 2021 Human',
      selectedGene: null,
      selectedSampleId: null
    });
  };

  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const handleOpenWorkbench = (tab?: WorkspaceTab) => {
    if (tab) {
      setActiveTab(tab);
    }
    handleNavigateView('workspace');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSearchSubmit = (query: string) => {
    const cleanQuery = query.trim().toUpperCase();
    if (!cleanQuery) return;

    // Check if query matches a known gene symbol
    const matchedGene = state.genes.find(g => g.toUpperCase() === cleanQuery) || cleanQuery;
    setInspectedGene(matchedGene);
    setActiveTab('explain');
    handleNavigateView('workspace');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-[#D6C2AD] selection:text-[#241A16] bg-[#FBF8F2]">
      {/* Research Use Only Persistent Disclaimer Banner */}
      <ScientificDisclaimerBanner />

      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        setCurrentView={(v) => handleNavigateView(v)}
        onSelectNCBIDataset={handleSelectNCBIDataset}
        state={state}
        onSearchSubmit={handleSearchSubmit}
      />

      {/* LANDING PAGE VIEW — Original Hero Cursor Spotlight + Scroll-Driven Brain & Neural Tree */}
      {currentView === 'landing' && (
        <main className="flex-1">
          <HeroSection />
          <NeuralTreeLanding onOpenWorkbench={handleOpenWorkbench} />
        </main>
      )}

      {/* PAGE 2 — INTEGRATED INTERACTIVE 3D BRAIN ATLAS */}
      {currentView === 'brain-atlas' && (
        <main className="flex-1">
          <BrainScene />
        </main>
      )}

      {/* SINGLE CONTINUOUS WORKSPACE VIEW */}
      {currentView === 'workspace' && (
        <div ref={workspaceRef} className="flex-1 flex bg-[#F5EFE6] text-[#38251E] min-h-[calc(100vh-87px)]">
          {/* 7-Tab Persistent Left Navigation */}
          <WorkspaceNav
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            collapsed={collapsedNav}
            setCollapsed={setCollapsedNav}
            state={state}
            onBackToLanding={() => handleNavigateView('landing')}
          />

          {/* Continuous Workspace Panel */}
          <main className="flex-1 p-6 md:p-8 overflow-y-auto">
            {activeTab === 'overview' && (
              <OverviewTab
                state={state}
                setActiveTab={setActiveTab}
                onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
              />
            )}

            {activeTab === 'dataset' && (
              <DatasetTab
                state={state}
                onUpdateState={handleUpdateState}
                onSelectNCBIDataset={handleSelectNCBIDataset}
              />
            )}

            {activeTab === 'analyze' && (
              <AnalyzeTab
                state={state}
                onUpdateState={handleUpdateState}
                setActiveTab={setActiveTab}
                onOpenSampleInspector={(sampleId) => setInspectedSampleId(sampleId)}
                onOpenSampleComparison={() => setIsSampleComparisonOpen(true)}
              />
            )}

            {activeTab === 'explain' && (
              <ExplainTab
                state={state}
                onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
                myPathwayGenes={myPathwayGenes}
                setMyPathwayGenes={setMyPathwayGenes}
                setActiveTab={setActiveTab}
              />
            )}

            {activeTab === 'pathways' && (
              <PathwaysTab
                state={state}
                onUpdateState={handleUpdateState}
                onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
                myPathwayGenes={myPathwayGenes}
              />
            )}

            {activeTab === 'docking' && (
              <DockingTab
                state={state}
                onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
              />
            )}

            {activeTab === 'results' && (
              <ResultsTab
                state={state}
                onResetAnalysis={() => handleSelectNCBIDataset('GSE63063')}
                setActiveTab={setActiveTab}
                onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
              />
            )}

            {activeTab === 'download' && (
              <DownloadTab state={state} />
            )}
          </main>
        </div>
      )}

      {/* Modals */}
      <GeneExplorerModal
        geneSymbol={inspectedGene}
        onClose={() => setInspectedGene(null)}
        state={state}
      />

      <SampleInspectorModal
        sampleId={inspectedSampleId}
        onClose={() => setInspectedSampleId(null)}
        state={state}
        onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
      />

      <SampleComparisonModal
        isOpen={isSampleComparisonOpen}
        onClose={() => setIsSampleComparisonOpen(false)}
        state={state}
        onOpenGeneModal={(symbol) => setInspectedGene(symbol)}
      />
    </div>
  );
}

export default App;
