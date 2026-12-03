import { WorkspaceTab } from '../components/workspace/WorkspaceNav';

/**
 * ============================================================================
 * NEURAL TREE LANDING SECTION — CONFIG & CONTENT (SOFT DOODLE PALETTE)
 * ============================================================================
 * No gradients — uses soft solid NeuroLens colors (#F5F8FC, #FFFFFF, #D6EFFA,
 * #5B7AD1, #7C96DE, #7CC6EE) and existing site copy.
 */

export const NEURAL_TREE_CONFIG = {
  /** Original NeuroLens light canvas background */
  backgroundColor: '#F5F8FC',

  /** Soft solid nerve & doodle palette (no gradients) */
  colors: {
    trunkPrimary: '#5B7AD1',     // Soft royal-periwinkle
    trunkSecondary: '#A5B4FC',   // Soft lavender-blue secondary strand
    branchStroke: '#6482D6',     // Soft muted royal blue
    twigStroke: '#7CC6EE',       // Soft sky cyan
    doodleFill: '#FFFFFF',       // Crisp paper white lobe fill
    doodleShadow: '#D6EFFA',     // Soft periwinkle doodle offset fill
    cerebellumFill: '#EBF5FC',   // Very soft ice blue
    nodeHalo: '#BAE6FD',         // Soft pastel sky pulse halo
    nodeCore: '#FFFFFF',         // Node dot center
    nodeRing: '#3B5DBF',         // Node dot outline
  },

  /**
   * Total scroll track height in viewport-height units (vh).
   * Higher = slower, more deliberate scroll pacing.
   */
  scrollTrackVh: 500,

  /** GSAP ScrollTrigger scrub lag in seconds (1 = smooth 1s catch-up) */
  scrubSeconds: 1,

  /** Lenis inertial smooth-scroll duration in seconds */
  lenisDuration: 1.15,
};

export interface NeuralBranchItem {
  id: string;
  navLabel: string;
  side: 'left' | 'right';
  /** Normalized scroll progress [0..1] when this branch starts drawing */
  drawStart: number;
  /** Normalized scroll progress [0..1] when this branch finishes drawing */
  drawEnd: number;
  /** Target scroll progress [0..1] when clicking its sticky nav anchor */
  anchorProgress: number;
  /** Y coordinate in the 1600-unit virtual SVG height */
  nodeY: number;
  /** Junction Y on the central trunk */
  trunkY: number;
  /** Existing site section content */
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  targetTab: WorkspaceTab;
}

export const NEURAL_BRAIN_INTRO = {
  badge: 'Neural Discovery Architecture',
  title: 'Full-Brain Transcriptomic & Pathway Network',
  subtitle: 'Scroll to trace the brainstem trunk and explore each analytical branch.',
};

export const NEURAL_BRANCHES: NeuralBranchItem[] = [
  {
    id: 'pipeline',
    navLabel: 'Pipeline',
    side: 'left',
    drawStart: 0.28,
    drawEnd: 0.36,
    anchorProgress: 0.41,
    trunkY: 525,
    nodeY: 555,
    eyebrow: '01 · Linear Discovery Pipeline',
    title: 'GEO Data, XGBoost, SHAP & Docking',
    description:
      "Explore Alzheimer's gene-expression data, train XGBoost models on NCBI GEO cohorts, and dock candidate molecules against 3D protein structures.",
    ctaLabel: 'Open Dataset',
    targetTab: 'dataset',
  },
  {
    id: 'workflow',
    navLabel: 'Workflow',
    side: 'right',
    drawStart: 0.39,
    drawEnd: 0.47,
    anchorProgress: 0.52,
    trunkY: 695,
    nodeY: 725,
    eyebrow: '02 · Step-by-Step Narrative',
    title: 'How NeuroLens Connects ML to Biology',
    description:
      'A continuous, transparent workflow from gene expression profiling and Enrichr pathway mapping to 3D molecular candidate screening.',
    ctaLabel: '10-Step Guide',
    targetTab: 'overview',
  },
  {
    id: 'why-exists',
    navLabel: 'Explainability',
    side: 'left',
    drawStart: 0.50,
    drawEnd: 0.58,
    anchorProgress: 0.63,
    trunkY: 865,
    nodeY: 895,
    eyebrow: '03 · Beyond Black-Box ML',
    title: 'Classification without explanation is incomplete science.',
    description:
      'NeuroLens bridges computational statistics and molecular biology, translating numerical weights into biological pathways and 3D target structures.',
    ctaLabel: 'Inspect SHAP',
    targetTab: 'explain',
  },
  {
    id: 'researchers',
    navLabel: 'Researchers',
    side: 'right',
    drawStart: 0.61,
    drawEnd: 0.69,
    anchorProgress: 0.74,
    trunkY: 1035,
    nodeY: 1065,
    eyebrow: '04 · Built for Researchers',
    title: 'Bench Scientists & Drug Discovery Teams',
    description:
      "You shouldn't need to write custom Python scripts just to understand what a machine-learning model learned from your gene-expression data.",
    ctaLabel: 'Run Analysis',
    targetTab: 'analyze',
  },
  {
    id: 'future-scope',
    navLabel: 'Future Scope',
    side: 'left',
    drawStart: 0.72,
    drawEnd: 0.80,
    anchorProgress: 0.85,
    trunkY: 1205,
    nodeY: 1235,
    eyebrow: '05 · Product Vision Roadmap',
    title: 'Where This Is Headed — Future Scope',
    description:
      "Produces a molecular profile — not a diagnosis — paving the way for early staging, longitudinal multi-omic cohorts, and in-silico hypotheses.",
    ctaLabel: 'Explore Docking',
    targetTab: 'docking',
  },
];

export const NEURAL_FINAL_CTA = {
  id: 'launch',
  navLabel: 'Launch',
  anchorProgress: 1.0,
  title: "Explore Alzheimer's Molecular Profiles.",
  description:
    'Launch NeuroLens Analytics with real NCBI GEO datasets (GSE63063, GSE1297, GSE5281) or drop in your experimental matrix.',
  buttonLabel: 'Open Workbench →',
};
