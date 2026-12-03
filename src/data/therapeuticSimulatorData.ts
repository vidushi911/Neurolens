// Therapeutic Response Simulator — Precision Medicine Data Layer
// NeuroLens Research Use Only (RUO)

export interface PatientProfile {
  id: string;
  label: string;
  age: number;
  apoeGenotype: string;
  mmseScore: number;
  stage: 'MCI' | 'Early AD' | 'Moderate AD';
  csfAbeta42: number; // pg/mL
  csfTau: number; // pg/mL
  csfPTau181: number; // pg/mL
  hippocampalVolume: number; // mL (normalized as % atrophy)
  amyloidPETSUVR: number;
  tauPETSUVR: number;
  plasmaNfL: number; // pg/mL
  keyFeatures: string[];
  dominantPathology: string[];
  description: string;
}

export interface BiologicalFactor {
  id: string;
  name: string;
  category: 'Amyloid' | 'Tau' | 'Neuroinflammation' | 'Synaptic' | 'Lipid/ApoE' | 'Oxidative Stress';
  severity: number; // 0–100
  direction: 'elevated' | 'reduced' | 'dysregulated';
  geneDrivers: string[];
  pathwayLink: string;
  description: string;
  clinicalCorrelate: string;
}

export interface TherapeuticCompound {
  id: string;
  name: string;
  genericName: string;
  class: string;
  mechanism: string;
  primaryTargets: string[];
  secondaryTargets: string[];
  clinicalStage: 'FDA Approved' | 'Phase III' | 'Phase II' | 'Phase I' | 'Preclinical';
  smiles: string;
  molecularWeight: number;
  logP: number;
  bbb: boolean; // Blood-brain barrier penetrant
  halfLifeHours: number;
  bindingEnergy: Record<string, number>; // target -> kcal/mol
  screeningScore: number; // 0-100
  lipinskiPass: boolean;
  lipinskiViolations: number;
  hbd: number;
  hba: number;
  tpsa: number;
  colorScheme: { bg: string; border: string; text: string; accent: string };
  tagline: string;
}

export interface PathwayEffect {
  pathwayName: string;
  category: string;
  baselineActivity: number; // 0–100
  predictedActivity: number; // after treatment
  confidence: number; // 0–1
  mechanisticNote: string;
  direction: 'upregulated' | 'downregulated' | 'normalized';
  genesAffected: string[];
}

export interface PatientContextualEffect {
  domain: string;
  biomarkerName: string;
  baselineValue: number;
  predictedChange: number; // percentage
  predictedValue: number;
  unit: string;
  direction: 'improve' | 'worsen' | 'neutral';
  confidence: number; // 0–1
  timeframeMonths: number;
}

export interface BenefitRisk {
  type: 'benefit' | 'risk';
  severity: 'low' | 'moderate' | 'high';
  probability: number; // 0–1
  title: string;
  description: string;
  mechanisticBasis: string;
  patientSpecificity?: string;
}

export interface ScientificEvidence {
  id: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  doi: string;
  evidenceType: 'RCT' | 'Phase III Trial' | 'Meta-analysis' | 'Preclinical' | 'Observational' | 'Mechanistic Study';
  sampleSize?: number;
  keyFinding: string;
  relevanceScore: number; // 0–1
  compoundIds: string[];
}

// ─── PATIENT PROFILES ───────────────────────────────────────────────────────

export const PATIENT_PROFILES: PatientProfile[] = [
  {
    id: 'patient-mci-apoe4',
    label: 'MCI — APOE ε4/ε4 Homozygous',
    age: 68,
    apoeGenotype: 'ε4/ε4',
    mmseScore: 26,
    stage: 'MCI',
    csfAbeta42: 612,
    csfTau: 289,
    csfPTau181: 32,
    hippocampalVolume: 8.2,
    amyloidPETSUVR: 1.52,
    tauPETSUVR: 1.18,
    plasmaNfL: 14.2,
    keyFeatures: ['Elevated amyloid burden', 'APOE ε4 homozygous (highest genetic risk)', 'Mild cognitive impairment', 'Early tau seeding in MTL'],
    dominantPathology: ['Amyloid', 'Lipid/ApoE', 'Neuroinflammation'],
    description: 'Pre-dementia stage with significant amyloid accumulation. APOE ε4/ε4 genotype confers ~12× elevated lifetime risk and impaired Aβ clearance. CSF Aβ42 is reduced (more amyloid plaques trapping peptide), tau is elevated but not yet at dementia threshold.'
  },
  {
    id: 'patient-early-ad-tau',
    label: 'Early AD — Tau-dominant Profile',
    age: 74,
    apoeGenotype: 'ε3/ε4',
    mmseScore: 21,
    stage: 'Early AD',
    csfAbeta42: 445,
    csfTau: 591,
    csfPTau181: 68,
    hippocampalVolume: 6.1,
    amyloidPETSUVR: 1.84,
    tauPETSUVR: 1.61,
    plasmaNfL: 28.7,
    keyFeatures: ['High neurofibrillary tangle burden', 'Significant hippocampal atrophy', 'GSK3β hyperactivation', 'Accelerated neurodegeneration'],
    dominantPathology: ['Tau', 'Synaptic', 'Oxidative Stress'],
    description: 'Established Alzheimer\'s dementia with tau as the primary driver of neurodegeneration. Neurofibrillary tangles are spreading beyond MTL into association cortices. GSK3β-mediated tau hyperphosphorylation is a dominant mechanistic feature.'
  },
  {
    id: 'patient-moderate-neuroinflammation',
    label: 'Moderate AD — Neuroinflammatory Profile',
    age: 79,
    apoeGenotype: 'ε3/ε3',
    mmseScore: 15,
    stage: 'Moderate AD',
    csfAbeta42: 312,
    csfTau: 782,
    csfPTau181: 95,
    hippocampalVolume: 4.3,
    amyloidPETSUVR: 2.21,
    tauPETSUVR: 2.04,
    plasmaNfL: 58.3,
    keyFeatures: ['Severe microglial activation', 'TREM2 loss-of-function features', 'Advanced hippocampal atrophy', 'High neuroinflammatory burden'],
    dominantPathology: ['Neuroinflammation', 'Amyloid', 'Tau', 'Synaptic'],
    description: 'Advanced Alzheimer\'s with prominent neuroinflammatory features. Microglia have transitioned to a dysfunctional state with impaired plaque clearance. TREM2 pathway dysregulation contributes to accelerated amyloid accumulation and synaptic loss.'
  }
];

// ─── BIOLOGICAL FACTORS ─────────────────────────────────────────────────────

export const BIOLOGICAL_FACTORS: Record<string, BiologicalFactor[]> = {
  'patient-mci-apoe4': [
    {
      id: 'bf-amyloid-cascade',
      name: 'Amyloid Cascade Activation',
      category: 'Amyloid',
      severity: 72,
      direction: 'elevated',
      geneDrivers: ['BACE1', 'APP', 'PSEN1'],
      pathwayLink: 'Amyloid precursor protein processing',
      description: 'BACE1-mediated cleavage of APP yields elevated Aβ40/42 oligomers. Aβ42/40 ratio inversely correlates with plaque load.',
      clinicalCorrelate: 'CSF Aβ42 ↓ 612 pg/mL (threshold: <800), amyloid PET SUVR 1.52'
    },
    {
      id: 'bf-apoe4-clearance',
      name: 'ApoE4-Mediated Aβ Clearance Deficit',
      category: 'Lipid/ApoE',
      severity: 88,
      direction: 'reduced',
      geneDrivers: ['APOE', 'ABCA1', 'CLU'],
      pathwayLink: 'Lipoprotein receptor-mediated Aβ clearance',
      description: 'ApoE4 isoform shows 2.5× lower affinity for Aβ than ApoE3, severely impairing receptor-mediated Aβ clearance and promoting plaque seeding.',
      clinicalCorrelate: 'APOE ε4/ε4 homozygous — highest risk genotype (~12× vs ε3/ε3)'
    },
    {
      id: 'bf-early-neuroinflammation',
      name: 'Early Microglial Priming',
      category: 'Neuroinflammation',
      severity: 48,
      direction: 'elevated',
      geneDrivers: ['TREM2', 'TYROBP', 'CD33'],
      pathwayLink: 'Microglial innate immune activation',
      description: 'Amyloid deposition triggers early microglial priming. TREM2-signaling microglial clusters form around plaques.',
      clinicalCorrelate: 'Elevated TSPO-PET signal in frontal cortex; elevated CSF sTREM2'
    },
    {
      id: 'bf-synaptic-reserve',
      name: 'Synaptic Reserve Reduction',
      category: 'Synaptic',
      severity: 34,
      direction: 'reduced',
      geneDrivers: ['SNAP25', 'NRXN1', 'SHANK3'],
      pathwayLink: 'Synaptic transmission and plasticity',
      description: 'Aβ oligomers disrupt NMDA-receptor mediated LTP, with early presynaptic terminal loss in the entorhinal-hippocampal circuit.',
      clinicalCorrelate: 'MMSE 26 — subtle memory encoding deficits; FDG-PET hypometabolism in parietal cortex'
    }
  ],
  'patient-early-ad-tau': [
    {
      id: 'bf-tau-hyperphosphorylation',
      name: 'GSK3β-Driven Tau Hyperphosphorylation',
      category: 'Tau',
      severity: 84,
      direction: 'elevated',
      geneDrivers: ['GSK3B', 'MAPT', 'CDK5'],
      pathwayLink: 'Tau phosphorylation and aggregation cascade',
      description: 'GSK3β hyperactivation drives pathological tau hyperphosphorylation at Ser202/Thr205 (AT8) and Thr181 (pTau181), promoting neurofibrillary tangle formation.',
      clinicalCorrelate: 'CSF pTau181: 68 pg/mL (severely elevated); tau PET SUVR 1.61 in entorhinal/hippocampal regions'
    },
    {
      id: 'bf-nft-spreading',
      name: 'Neurofibrillary Tangle Propagation',
      category: 'Tau',
      severity: 71,
      direction: 'elevated',
      geneDrivers: ['MAPT', 'FKBP51', 'HSP90'],
      pathwayLink: 'Prion-like tau propagation',
      description: 'Tau pathology has spread beyond Braak Stage III–IV — from entorhinal cortex into lateral temporal and frontal association areas.',
      clinicalCorrelate: 'Braak Stage III-IV tau PET pattern; hippocampal volume 6.1 mL (significant atrophy)'
    },
    {
      id: 'bf-synaptic-loss',
      name: 'Synaptic Protein Depletion',
      category: 'Synaptic',
      severity: 76,
      direction: 'reduced',
      geneDrivers: ['SNAP25', 'SYP', 'NRGN'],
      pathwayLink: 'Cholinergic and glutamatergic neurotransmission',
      description: 'Tau-driven axonal transport failure causes severe depletion of synaptic vesicle proteins. AChE activity is markedly reduced in hippocampus and cortex.',
      clinicalCorrelate: 'MMSE 21 — significant episodic memory impairment; plasma NfL 28.7 pg/mL (axonal damage)'
    },
    {
      id: 'bf-oxidative-stress',
      name: 'Mitochondrial Oxidative Stress',
      category: 'Oxidative Stress',
      severity: 62,
      direction: 'elevated',
      geneDrivers: ['SOD2', 'PINK1', 'PARK2'],
      pathwayLink: 'Mitochondrial dysfunction and ROS production',
      description: 'Tau-impaired mitochondrial transport leads to elevated ROS, cytochrome-c release, and caspase-3 activation in vulnerable neurons.',
      clinicalCorrelate: 'Elevated 8-OHdG in CSF; mitochondrial dysfunction on FDG-PET'
    }
  ],
  'patient-moderate-neuroinflammation': [
    {
      id: 'bf-microglial-activation',
      name: 'Dysfunctional Microglial Activation',
      category: 'Neuroinflammation',
      severity: 92,
      direction: 'elevated',
      geneDrivers: ['TREM2', 'CSF1R', 'P2RY12', 'TMEM119'],
      pathwayLink: 'NF-κB and NLRP3 inflammasome activation',
      description: 'Microglia have transitioned from a homeostatic to a disease-associated (DAM) state. TREM2 loss-of-function impairs microglial clustering around plaques, releasing pro-inflammatory cytokines (IL-1β, TNFα, IL-6).',
      clinicalCorrelate: 'Elevated CSF IL-6 and TNFα; TSPO-PET shows widespread neuroinflammation'
    },
    {
      id: 'bf-amyloid-severe',
      name: 'Severe Amyloid Plaque Burden',
      category: 'Amyloid',
      severity: 91,
      direction: 'elevated',
      geneDrivers: ['BACE1', 'APP', 'PSEN1'],
      pathwayLink: 'Amyloid precursor protein processing',
      description: 'Dense-core amyloid plaques coexist with diffuse Aβ deposits. Neuritic plaques surrounded by dystrophic neurites represent advanced amyloid toxicity.',
      clinicalCorrelate: 'Amyloid PET SUVR 2.21 — severely elevated; CSF Aβ42 312 pg/mL (very low)'
    },
    {
      id: 'bf-tau-severe',
      name: 'Advanced Tau Pathology (Braak V–VI)',
      category: 'Tau',
      severity: 88,
      direction: 'elevated',
      geneDrivers: ['MAPT', 'GSK3B', 'DYRK1A'],
      pathwayLink: 'Tau phosphorylation and aggregation cascade',
      description: 'Tau pathology has reached isocortical Braak Stage V–VI, with widespread NFT in all association cortices and irreversible neuronal loss.',
      clinicalCorrelate: 'Tau PET SUVR 2.04; MMSE 15 — severe cognitive impairment'
    },
    {
      id: 'bf-synaptic-severe',
      name: 'Severe Synaptic and Network Failure',
      category: 'Synaptic',
      severity: 85,
      direction: 'reduced',
      geneDrivers: ['SNAP25', 'BDNF', 'NTRK2'],
      pathwayLink: 'Default mode network disruption',
      description: 'Advanced synaptic failure with loss of corticocortical connectivity. BDNF/TrkB signaling is severely impaired, halting neuroplasticity mechanisms.',
      clinicalCorrelate: 'Plasma NfL 58.3 pg/mL — severe axonal degeneration marker; widespread FDG-PET hypometabolism'
    }
  ]
};

// ─── THERAPEUTIC COMPOUNDS ───────────────────────────────────────────────────

export const THERAPEUTIC_COMPOUNDS: TherapeuticCompound[] = [
  {
    id: 'tc-lecanemab',
    name: 'Lecanemab',
    genericName: 'Lecanemab (BAN2401)',
    class: 'Anti-amyloid Monoclonal Antibody',
    mechanism: 'Preferentially binds and clears soluble Aβ protofibrils (large, globular Aβ aggregates), reducing amyloid plaque burden via microglial Fc-receptor-mediated phagocytosis.',
    primaryTargets: ['APP', 'Aβ protofibrils'],
    secondaryTargets: ['FcγRIII (microglial)', 'Aβ42 fibrils'],
    clinicalStage: 'FDA Approved',
    smiles: 'Monoclonal antibody (IgG1)',
    molecularWeight: 148000,
    logP: -3.2,
    bbb: true,
    halfLifeHours: 360,
    bindingEnergy: { APP: -12.8, BACE1: -4.2 },
    screeningScore: 87,
    lipinskiPass: false,
    lipinskiViolations: 3,
    hbd: 0,
    hba: 0,
    tpsa: 0,
    colorScheme: { bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-900', accent: 'bg-violet-600' },
    tagline: 'FDA-approved Aβ protofibril clearance — the most clinically validated anti-amyloid approach'
  },
  {
    id: 'tc-verubecestat',
    name: 'Verubecestat',
    genericName: 'Verubecestat (MK-8931)',
    class: 'BACE1 Aspartyl Protease Inhibitor',
    mechanism: 'Small molecule competitive inhibitor of BACE1 catalytic site, blocking APP cleavage at the β-secretase site and halting de novo Aβ peptide production.',
    primaryTargets: ['BACE1', 'BACE2'],
    secondaryTargets: ['APP processing'],
    clinicalStage: 'Phase III',
    smiles: 'CC1(C2=CC(=CC=C2)F)N=C(N)NC1(=O)c3cncc(n3)c4cccnc4',
    molecularWeight: 376.39,
    logP: 2.15,
    bbb: true,
    halfLifeHours: 12,
    bindingEnergy: { BACE1: -9.8, APP: -7.2 },
    screeningScore: 82,
    lipinskiPass: true,
    lipinskiViolations: 0,
    hbd: 2,
    hba: 6,
    tpsa: 84.12,
    colorScheme: { bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-900', accent: 'bg-sky-600' },
    tagline: 'Brain-penetrant BACE1 inhibitor — directly blocks Aβ production at its enzymatic source'
  },
  {
    id: 'tc-tideglusib',
    name: 'Tideglusib',
    genericName: 'Tideglusib (NP031112)',
    class: 'GSK3β Kinase Inhibitor',
    mechanism: 'Non-ATP competitive, irreversible GSK3β inhibitor. Blocks tau hyperphosphorylation by preventing GSK3β from phosphorylating MAPT at pathological epitopes (Ser202, Thr205, Thr181).',
    primaryTargets: ['GSK3B'],
    secondaryTargets: ['CDK5', 'DYRK1A'],
    clinicalStage: 'Phase II',
    smiles: 'O=C1CSC(=N1)c2cc3ccccc3[nH]2',
    molecularWeight: 254.33,
    logP: 3.47,
    bbb: true,
    halfLifeHours: 24,
    bindingEnergy: { GSK3B: -9.4, CDK5: -7.1 },
    screeningScore: 74,
    lipinskiPass: true,
    lipinskiViolations: 0,
    hbd: 1,
    hba: 3,
    tpsa: 58.76,
    colorScheme: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-900', accent: 'bg-amber-600' },
    tagline: 'Tau-targeting GSK3β inhibitor — interrupts the phosphorylation cascade driving tangle formation'
  },
  {
    id: 'tc-al002',
    name: 'AL002c (TREM2 Agonist)',
    genericName: 'AL002c (Anti-TREM2 mAb)',
    class: 'TREM2 Microglial Agonist Antibody',
    mechanism: 'Agonistic monoclonal antibody targeting TREM2 extracellular domain, restoring microglial phagocytic function, Aβ plaque clearance capacity, and suppressing neuroinflammatory cytokine production.',
    primaryTargets: ['TREM2'],
    secondaryTargets: ['TYROBP (DAP12)', 'CSF1R'],
    clinicalStage: 'Phase II',
    smiles: 'Monoclonal antibody (IgG1 agonist)',
    molecularWeight: 146000,
    logP: -3.0,
    bbb: true,
    halfLifeHours: 504,
    bindingEnergy: { TREM2: -13.1 },
    screeningScore: 79,
    lipinskiPass: false,
    lipinskiViolations: 3,
    hbd: 0,
    hba: 0,
    tpsa: 0,
    colorScheme: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-900', accent: 'bg-emerald-600' },
    tagline: 'Next-generation neuroinflammation modulator — restores microglial health and plaque clearance'
  },
  {
    id: 'tc-donepezil',
    name: 'Donepezil',
    genericName: 'Donepezil (Aricept)',
    class: 'Acetylcholinesterase Inhibitor',
    mechanism: 'Reversible, non-competitive AChE inhibitor. Increases synaptic acetylcholine concentrations by blocking enzymatic degradation, enhancing cholinergic neurotransmission in hippocampus and cortex.',
    primaryTargets: ['ACHE', 'BCHE'],
    secondaryTargets: ['CHRNA7 (nicotinic)', 'NMDA receptor'],
    clinicalStage: 'FDA Approved',
    smiles: 'COc1cc2c(cc1OC)C(=O)C(CC1CCN(Cc3ccccc3)CC1)C2',
    molecularWeight: 379.49,
    logP: 4.27,
    bbb: true,
    halfLifeHours: 72,
    bindingEnergy: { ACHE: -8.4, BCHE: -7.9 },
    screeningScore: 71,
    lipinskiPass: true,
    lipinskiViolations: 0,
    hbd: 0,
    hba: 4,
    tpsa: 38.77,
    colorScheme: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-900', accent: 'bg-rose-600' },
    tagline: 'FDA gold-standard cholinergic enhancer — symptomatic relief through neurotransmitter support'
  },
  {
    id: 'tc-curcumin-nanoform',
    name: 'Curcumin-NLC',
    genericName: 'Curcumin Nanostructured Lipid Carrier',
    class: 'Multi-target Polyphenol Nanoformulation',
    mechanism: 'Nanostructured lipid carrier formulation of curcumin with enhanced BBB penetration. Acts as a multi-target agent: inhibits Aβ aggregation, suppresses NF-κB neuroinflammation, inhibits GSK3β/CDK5, and scavenges reactive oxygen species.',
    primaryTargets: ['Aβ42 aggregation', 'NF-κB', 'GSK3B'],
    secondaryTargets: ['BACE1', 'COX-2', 'TNF-α'],
    clinicalStage: 'Phase II',
    smiles: 'COc1cc(/C=C/C(=O)CC(=O)/C=C/c2ccc(O)c(OC)c2)ccc1O',
    molecularWeight: 368.38,
    logP: 3.20,
    bbb: true,
    halfLifeHours: 8,
    bindingEnergy: { GSK3B: -9.4, BACE1: -8.1, APOE: -9.1 },
    screeningScore: 68,
    lipinskiPass: true,
    lipinskiViolations: 0,
    hbd: 2,
    hba: 6,
    tpsa: 93.06,
    colorScheme: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-900', accent: 'bg-orange-500' },
    tagline: 'Multi-target natural compound nanoformulation — anti-amyloid, anti-inflammatory, and neuroprotective'
  }
];

// ─── PATHWAY RESPONSES ───────────────────────────────────────────────────────

export function getPathwayEffects(compoundIds: string[], patientId: string): PathwayEffect[] {
  const compound = THERAPEUTIC_COMPOUNDS.find(c => compoundIds.includes(c.id));
  const isMulti = compoundIds.length > 1;
  
  const basePathways: PathwayEffect[] = [
    {
      pathwayName: 'Amyloid Precursor Protein Processing',
      category: 'Amyloidogenesis',
      baselineActivity: patientId.includes('moderate') ? 91 : patientId.includes('early') ? 82 : 72,
      predictedActivity: 0,
      confidence: 0.82,
      mechanisticNote: '',
      direction: 'downregulated',
      genesAffected: ['BACE1', 'APP', 'PSEN1', 'ADAM10']
    },
    {
      pathwayName: 'Tau Phosphorylation Cascade (GSK3β/CDK5)',
      category: 'Tauopathy',
      baselineActivity: patientId.includes('early') ? 84 : patientId.includes('moderate') ? 88 : 38,
      predictedActivity: 0,
      confidence: 0.78,
      mechanisticNote: '',
      direction: 'downregulated',
      genesAffected: ['GSK3B', 'CDK5', 'MAPT', 'DYRK1A', 'PP2A']
    },
    {
      pathwayName: 'NF-κB Neuroinflammatory Signaling',
      category: 'Neuroinflammation',
      baselineActivity: patientId.includes('moderate') ? 92 : patientId.includes('mci') ? 48 : 61,
      predictedActivity: 0,
      confidence: 0.74,
      mechanisticNote: '',
      direction: 'downregulated',
      genesAffected: ['NFKB1', 'RELA', 'IL1B', 'TNF', 'TREM2']
    },
    {
      pathwayName: 'Cholinergic Synaptic Transmission',
      category: 'Neurotransmission',
      baselineActivity: patientId.includes('moderate') ? 22 : patientId.includes('early') ? 36 : 54,
      predictedActivity: 0,
      confidence: 0.88,
      mechanisticNote: '',
      direction: 'upregulated',
      genesAffected: ['ACHE', 'BCHE', 'CHAT', 'CHRNA7', 'SLC18A3']
    },
    {
      pathwayName: 'Mitochondrial Oxidative Phosphorylation',
      category: 'Bioenergetics',
      baselineActivity: patientId.includes('early') ? 41 : patientId.includes('moderate') ? 28 : 62,
      predictedActivity: 0,
      confidence: 0.65,
      mechanisticNote: '',
      direction: 'upregulated',
      genesAffected: ['PINK1', 'PARK2', 'SOD2', 'NDUFS1', 'UQCRC1']
    },
    {
      pathwayName: 'Microglial Phagocytosis & Plaque Clearance',
      category: 'Innate Immunity',
      baselineActivity: patientId.includes('moderate') ? 18 : patientId.includes('early') ? 34 : 48,
      predictedActivity: 0,
      confidence: 0.72,
      mechanisticNote: '',
      direction: 'upregulated',
      genesAffected: ['TREM2', 'TYROBP', 'CSF1R', 'CX3CR1', 'P2RY12']
    },
    {
      pathwayName: 'BDNF–TrkB Neuroprotective Signaling',
      category: 'Neuroplasticity',
      baselineActivity: patientId.includes('moderate') ? 21 : patientId.includes('early') ? 38 : 58,
      predictedActivity: 0,
      confidence: 0.71,
      mechanisticNote: '',
      direction: 'upregulated',
      genesAffected: ['BDNF', 'NTRK2', 'CREB1', 'AKT1', 'MTOR']
    }
  ];

  // Apply compound-specific deltas
  return basePathways.map(pathway => {
    let delta = 0;
    let note = '';

    compoundIds.forEach(cid => {
      if (cid === 'tc-lecanemab') {
        if (pathway.pathwayName.includes('Amyloid')) { delta += -28; note = 'Lecanemab clears protofibrils, reducing upstream APP processing pressure.'; }
        if (pathway.pathwayName.includes('NF-κB')) { delta += -12; note = 'Reduced Aβ burden decreases DAMP-driven TLR/NF-κB activation.'; }
        if (pathway.pathwayName.includes('Tau')) { delta += -8; note = 'Indirect tau benefit: reduced Aβ oligomer-driven GSK3β activation.'; }
        if (pathway.pathwayName.includes('Phagocytosis')) { delta += +14; note = 'Fc-receptor engagement activates microglial phagocytic program.'; }
      }
      if (cid === 'tc-verubecestat') {
        if (pathway.pathwayName.includes('Amyloid')) { delta += -34; note = 'BACE1 inhibition blocks ~80% of amyloidogenic APP cleavage.'; }
        if (pathway.pathwayName.includes('Tau')) { delta += -11; note = 'Reduced Aβ42 production decreases GSK3β-activating neurotoxic load.'; }
        if (pathway.pathwayName.includes('NF-κB')) { delta += -9; note = 'Lower Aβ burden reduces NLRP3 inflammasome priming by DAMPs.'; }
      }
      if (cid === 'tc-tideglusib') {
        if (pathway.pathwayName.includes('Tau')) { delta += -38; note = 'Direct, irreversible GSK3β inhibition halts tau hyperphosphorylation at AT8 and pTau181 epitopes.'; }
        if (pathway.pathwayName.includes('BDNF')) { delta += +18; note = 'GSK3β inhibition de-represses AKT/mTOR-BDNF transcriptional activation.'; }
        if (pathway.pathwayName.includes('NF-κB')) { delta += -15; note = 'GSK3β regulates NF-κB p65 nuclear translocation; inhibition reduces IL-1β/TNFα.'; }
        if (pathway.pathwayName.includes('Mitochondrial')) { delta += +12; note = 'GSK3β inhibition reduces mitochondrial permeability transition pore opening.'; }
      }
      if (cid === 'tc-al002') {
        if (pathway.pathwayName.includes('Phagocytosis')) { delta += +38; note = 'TREM2 agonism restores full DAM microglial phagocytic competency and plaque barrier.'; }
        if (pathway.pathwayName.includes('NF-κB')) { delta += -31; note = 'TREM2 signaling suppresses NLRP3 inflammasome and NF-κB-driven neuroinflammation.'; }
        if (pathway.pathwayName.includes('Amyloid')) { delta += -18; note = 'Enhanced microglial clearance removes Aβ before dense-core plaque formation.'; }
      }
      if (cid === 'tc-donepezil') {
        if (pathway.pathwayName.includes('Cholinergic')) { delta += +32; note = 'AChE inhibition raises synaptic ACh by ~150%, restoring cholinergic neurotransmission.'; }
        if (pathway.pathwayName.includes('BDNF')) { delta += +11; note = 'Cholinergic enhancement activates M1-mAChR-BDNF transcriptional signaling.'; }
        if (pathway.pathwayName.includes('NF-κB')) { delta += -6; note = 'α7-nAChR activation has mild anti-inflammatory effect on microglial NF-κB.'; }
      }
      if (cid === 'tc-curcumin-nanoform') {
        if (pathway.pathwayName.includes('NF-κB')) { delta += -26; note = 'Curcumin directly blocks IKKβ phosphorylation, preventing NF-κB p65 nuclear translocation.'; }
        if (pathway.pathwayName.includes('Tau')) { delta += -18; note = 'Curcumin inhibits GSK3β and prevents Aβ-induced CDK5 activation.'; }
        if (pathway.pathwayName.includes('Amyloid')) { delta += -14; note = 'Curcumin binds Aβ42 fibril ends, capping growth and promoting disaggregation.'; }
        if (pathway.pathwayName.includes('Mitochondrial')) { delta += +21; note = 'Curcumin activates PGC-1α, upregulating mitochondrial biogenesis and ROS scavenging.'; }
        if (pathway.pathwayName.includes('BDNF')) { delta += +15; note = 'NF-κB inhibition de-represses BDNF promoter; curcumin activates CREB independently.'; }
      }
    });

    // Find the note from the last non-empty one
    const nonEmptyNote = note || `${compoundIds.length > 1 ? 'Combined treatment' : 'Treatment'} modulates this pathway via primary target engagement.`;

    const rawPredicted = pathway.direction === 'upregulated'
      ? Math.min(95, pathway.baselineActivity + Math.abs(delta))
      : Math.max(5, pathway.baselineActivity + delta);
    
    return {
      ...pathway,
      predictedActivity: Math.round(rawPredicted),
      mechanisticNote: nonEmptyNote,
      confidence: isMulti ? Math.min(0.95, pathway.confidence + 0.08) : pathway.confidence
    };
  });
}

// ─── PATIENT CONTEXTUAL EFFECTS ───────────────────────────────────────────────

export function getPatientContextualEffects(compoundIds: string[], patientId: string): PatientContextualEffect[] {
  const patient = PATIENT_PROFILES.find(p => p.id === patientId);
  if (!patient) return [];

  const hasLecanemab = compoundIds.includes('tc-lecanemab');
  const hasVerubecestat = compoundIds.includes('tc-verubecestat');
  const hasTideglusib = compoundIds.includes('tc-tideglusib');
  const hasAL002 = compoundIds.includes('tc-al002');
  const hasDonepezil = compoundIds.includes('tc-donepezil');
  const hasCurcumin = compoundIds.includes('tc-curcumin-nanoform');

  // Baseline Aβ42 change
  let abeta42Change = 0;
  if (hasLecanemab) abeta42Change += 22;
  if (hasVerubecestat) abeta42Change += 18;
  if (hasCurcumin) abeta42Change += 9;
  if (hasAL002) abeta42Change += 8;

  // pTau181 change
  let ptauChange = 0;
  if (hasTideglusib) ptauChange -= 31;
  if (hasLecanemab) ptauChange -= 12;
  if (hasCurcumin) ptauChange -= 14;
  if (hasVerubecestat) ptauChange -= 8;

  // Hippocampal volume change (atrophy slowing)
  let hippoChange = 0;
  if (hasTideglusib) hippoChange += 0.3;
  if (hasLecanemab) hippoChange += 0.22;
  if (hasDonepezil) hippoChange += 0.08;
  if (hasAL002) hippoChange += 0.18;

  // MMSE change
  let mmseChange = 0;
  if (hasDonepezil) mmseChange += 1.8;
  if (hasLecanemab) mmseChange += 0.45;
  if (hasTideglusib) mmseChange += 0.6;
  if (hasCurcumin) mmseChange += 0.4;

  // NfL change
  let nflChange = 0;
  if (hasTideglusib) nflChange -= 14;
  if (hasLecanemab) nflChange -= 18;
  if (hasAL002) nflChange -= 11;

  return [
    {
      domain: 'CSF Biomarker',
      biomarkerName: 'CSF Aβ42',
      baselineValue: patient.csfAbeta42,
      predictedChange: Math.round(abeta42Change),
      predictedValue: Math.round(patient.csfAbeta42 * (1 + abeta42Change / 100)),
      unit: 'pg/mL',
      direction: abeta42Change > 0 ? 'improve' : 'neutral',
      confidence: hasLecanemab || hasVerubecestat ? 0.83 : 0.58,
      timeframeMonths: 18
    },
    {
      domain: 'CSF Biomarker',
      biomarkerName: 'CSF pTau181',
      baselineValue: patient.csfPTau181,
      predictedChange: Math.round(ptauChange),
      predictedValue: Math.round(patient.csfPTau181 * (1 + ptauChange / 100)),
      unit: 'pg/mL',
      direction: ptauChange < 0 ? 'improve' : 'neutral',
      confidence: hasTideglusib ? 0.76 : 0.52,
      timeframeMonths: 12
    },
    {
      domain: 'Neuroimaging',
      biomarkerName: 'Hippocampal Volume',
      baselineValue: patient.hippocampalVolume,
      predictedChange: Math.round(hippoChange * 10) / 10,
      predictedValue: Math.round((patient.hippocampalVolume + hippoChange) * 10) / 10,
      unit: 'mL',
      direction: hippoChange > 0 ? 'improve' : 'neutral',
      confidence: 0.64,
      timeframeMonths: 24
    },
    {
      domain: 'Cognitive Assessment',
      biomarkerName: 'MMSE Score',
      baselineValue: patient.mmseScore,
      predictedChange: Math.round(mmseChange * 10) / 10,
      predictedValue: Math.min(30, Math.round((patient.mmseScore + mmseChange) * 10) / 10),
      unit: 'points',
      direction: mmseChange > 0 ? 'improve' : 'neutral',
      confidence: hasDonepezil ? 0.84 : 0.61,
      timeframeMonths: 12
    },
    {
      domain: 'Plasma Biomarker',
      biomarkerName: 'Plasma NfL',
      baselineValue: patient.plasmaNfL,
      predictedChange: Math.round(nflChange),
      predictedValue: Math.max(8, Math.round(patient.plasmaNfL * (1 + nflChange / 100))),
      unit: 'pg/mL',
      direction: nflChange < 0 ? 'improve' : 'neutral',
      confidence: 0.67,
      timeframeMonths: 18
    }
  ];
}

// ─── BENEFITS & RISKS ────────────────────────────────────────────────────────

export function getBenefitsAndRisks(compoundIds: string[], patientId: string): BenefitRisk[] {
  const patient = PATIENT_PROFILES.find(p => p.id === patientId);
  const results: BenefitRisk[] = [];
  const isApoe4 = patient?.apoeGenotype.includes('ε4');

  compoundIds.forEach(cid => {
    if (cid === 'tc-lecanemab') {
      results.push(
        { type: 'benefit', severity: 'high', probability: 0.82, title: 'Significant Amyloid Burden Reduction', description: 'Reduces Aβ protofibril load by ~60–70% on amyloid PET after 18 months. Slows clinical decline by 27% on CDR-SB scale.', mechanisticBasis: 'Fc-receptor-mediated microglial phagocytosis of Aβ protofibrils.', patientSpecificity: isApoe4 ? 'MCI/Early AD stage maximizes benefit window before irreversible neuronal loss.' : undefined },
        { type: 'risk', severity: 'high', probability: isApoe4 ? 0.35 : 0.21, title: 'ARIA-E (Amyloid-Related Imaging Abnormalities)', description: 'Vasogenic cerebral edema occurs in 21–37% of patients (higher in APOE ε4 carriers). Usually asymptomatic but requires MRI monitoring.', mechanisticBasis: 'Rapid Aβ clearance from vessel walls triggers complement-mediated inflammation.', patientSpecificity: isApoe4 ? 'APOE ε4 carriers have elevated ARIA-E risk. Requires 3-monthly MRI protocol.' : undefined },
        { type: 'risk', severity: 'moderate', probability: 0.14, title: 'ARIA-H (Microhemorrhages)', description: 'Cerebral microhemorrhages observed in ~14% of treated patients, typically asymptomatic.', mechanisticBasis: 'Aβ removal from cerebral vessel walls may transiently weaken perivascular integrity.', patientSpecificity: undefined }
      );
    }
    if (cid === 'tc-verubecestat') {
      results.push(
        { type: 'benefit', severity: 'high', probability: 0.87, title: 'Near-Complete Aβ Production Blockade', description: 'Reduces CSF Aβ42 and Aβ40 by up to 90% within 2 weeks. Prevents new plaque seeding if initiated early.', mechanisticBasis: 'Competitive BACE1 catalytic site inhibition prevents APP β-cleavage.', patientSpecificity: 'Maximal benefit in MCI stage before irreversible amyloid plaque consolidation.' },
        { type: 'risk', severity: 'moderate', probability: 0.31, title: 'BACE2-Mediated Off-Target Effects', description: 'BACE2 substrate cleavage (TMEM27, CHL1) may cause melanocyte pigmentation changes and peripheral neuropathy.', mechanisticBasis: 'BACE1/BACE2 active site homology leads to partial BACE2 inhibition.', patientSpecificity: undefined },
        { type: 'risk', severity: 'low', probability: 0.18, title: 'Synaptic Plasticity Suppression', description: 'BACE1 substrates include NRG1, required for myelination and synaptic organization. Long-term blockade may impair LTP.', mechanisticBasis: 'NRG1/ErbB signaling for axon myelination is BACE1-dependent.', patientSpecificity: undefined }
      );
    }
    if (cid === 'tc-tideglusib') {
      results.push(
        { type: 'benefit', severity: 'high', probability: 0.74, title: 'Direct Tau Hyperphosphorylation Suppression', description: 'Reduces tau hyperphosphorylation at AT8, AT100, and pTau181 epitopes by 40–60%. Slows neurofibrillary tangle progression.', mechanisticBasis: 'Irreversible GSK3β inactivation by thiadiazolidinone binding to catalytic cysteine.', patientSpecificity: 'Most effective in early-to-moderate tau pathology (Braak III–IV) before irreversible NFT consolidation.' },
        { type: 'benefit', severity: 'moderate', probability: 0.68, title: 'Enhanced Neuroprotection via AKT/mTOR', description: 'GSK3β inhibition relieves suppression of PI3K/AKT/mTOR neuroprotective signaling. Enhances BDNF expression and neuronal survival.', mechanisticBasis: 'GSK3β phosphorylates and destabilizes AKT; inhibition increases AKT activity ~180%.', patientSpecificity: undefined },
        { type: 'risk', severity: 'low', probability: 0.22, title: 'Glycogen Synthesis Alteration', description: 'GSK3β is the primary regulator of glycogen synthase. Inhibition may alter hepatic glycogen storage.', mechanisticBasis: 'Peripheral GSK3β inhibition de-represses glycogen synthase activity.', patientSpecificity: 'Monitor blood glucose in diabetic patients.' }
      );
    }
    if (cid === 'tc-al002') {
      results.push(
        { type: 'benefit', severity: 'high', probability: 0.79, title: 'Microglial Phagocytic Restoration', description: 'Restores TREM2-mediated microglial plaque clearance, DAM signature induction, and shifts microglia from dysfunctional to plaque-barrier competent state.', mechanisticBasis: 'TREM2 agonism signals through DAP12 → Syk → PLCγ pathway to activate microglial phagocytosis.', patientSpecificity: undefined },
        { type: 'benefit', severity: 'moderate', probability: 0.71, title: 'Neuroinflammation Resolution', description: 'Suppresses NLRP3 inflammasome activation and reduces IL-1β, TNFα, and IL-6 in CSF by up to 40%.', mechanisticBasis: 'TREM2 signaling activates anti-inflammatory PI3K/AKT axis, antagonizing NF-κB.', patientSpecificity: 'Maximum benefit in neuroinflammation-dominant profiles.' },
        { type: 'risk', severity: 'low', probability: 0.11, title: 'Microglial Hyperactivation Risk', description: 'Over-agonism of TREM2 may push microglia towards hyperactivated phagocytic state, potentially clearing healthy synapses.', mechanisticBasis: 'TREM2 over-signaling via complement C1q-mediated synapse tagging.', patientSpecificity: undefined }
      );
    }
    if (cid === 'tc-donepezil') {
      results.push(
        { type: 'benefit', severity: 'high', probability: 0.89, title: 'Sustained Cognitive Function Stabilization', description: 'Improves MMSE by 1–3 points and delays clinical deterioration by 6–12 months. FDA-approved efficacy across mild-to-severe AD.', mechanisticBasis: 'Synaptic ACh concentration increased 2.5×; M1-mAChR/α7-nAChR activation enhances memory circuits.', patientSpecificity: undefined },
        { type: 'risk', severity: 'moderate', probability: 0.28, title: 'Cholinergic GI Adverse Effects', description: 'Nausea, vomiting, diarrhea, and anorexia occur in 10–30% of patients, especially during dose escalation.', mechanisticBasis: 'Peripheral AChE inhibition in enteric nervous system enhances GI motility.', patientSpecificity: 'Slow dose titration (5 mg for 4 weeks before 10 mg) significantly reduces GI side effects.' },
        { type: 'risk', severity: 'low', probability: 0.12, title: 'Bradycardia and Cardiac Conduction', description: 'Vagotonic effect can cause bradycardia or PR interval prolongation, particularly with pre-existing conduction disease.', mechanisticBasis: 'Cardiac muscarinic M2 receptor activation slows sinus node automaticity.', patientSpecificity: undefined }
      );
    }
    if (cid === 'tc-curcumin-nanoform') {
      results.push(
        { type: 'benefit', severity: 'moderate', probability: 0.71, title: 'Multi-Target Anti-amyloid and Anti-inflammatory', description: 'Simultaneously inhibits Aβ aggregation, NF-κB neuroinflammation, GSK3β tau kinase, and generates potent antioxidant defense.', mechanisticBasis: 'Phenolic bis-enone core chelates metal ions, disrupts β-sheet stacking, and alkylates IKKβ/Cys.', patientSpecificity: undefined },
        { type: 'benefit', severity: 'moderate', probability: 0.65, title: 'Nanoformulation Enhanced BBB Penetration', description: 'NLC formulation overcomes native curcumin bioavailability (<1%) — achieves ~12× higher brain concentrations than conventional curcumin.', mechanisticBasis: 'Lipid nanoparticle surface ApoE coating enables LDL-receptor-mediated transcytosis across BBB.', patientSpecificity: undefined },
        { type: 'risk', severity: 'low', probability: 0.15, title: 'Iron Chelation Risk at High Doses', description: 'Curcumin chelates Fe2+/Fe3+ and may cause mild iron deficiency anemia at high doses in pre-existing iron-deficiency states.', mechanisticBasis: 'β-diketone moiety forms stable 1:1 complex with iron ions, reducing systemic availability.', patientSpecificity: 'Monitor serum ferritin and iron stores at baseline.' }
      );
    }
  });

  return results;
}

// ─── SCIENTIFIC EVIDENCE ─────────────────────────────────────────────────────

export const SCIENTIFIC_EVIDENCE: ScientificEvidence[] = [
  {
    id: 'ev-clarity-ad',
    authors: 'van Dyck CH, Swanson CJ, Aisen P, et al.',
    year: 2023,
    title: 'Lecanemab in Early Alzheimer\'s Disease',
    journal: 'New England Journal of Medicine',
    doi: '10.1056/NEJMoa2212948',
    evidenceType: 'Phase III Trial',
    sampleSize: 1795,
    keyFinding: 'Lecanemab reduced amyloid PET by 59.1 centiloids and slowed clinical decline by 27% on CDR-SB at 18 months versus placebo (CLARITY AD trial).',
    relevanceScore: 0.97,
    compoundIds: ['tc-lecanemab']
  },
  {
    id: 'ev-verubecestat-mk',
    authors: 'Egan MF, Kost J, Tariot PN, et al.',
    year: 2018,
    title: 'Randomized Trial of Verubecestat for Mild-to-Moderate Alzheimer\'s Disease',
    journal: 'New England Journal of Medicine',
    doi: '10.1056/NEJMoa1706441',
    evidenceType: 'RCT',
    sampleSize: 1958,
    keyFinding: 'Verubecestat reduced CSF Aβ40 and Aβ42 by 63–81% at 12 months, confirming robust BACE1 target engagement, though clinical benefit was not demonstrated in manifest AD.',
    relevanceScore: 0.91,
    compoundIds: ['tc-verubecestat']
  },
  {
    id: 'ev-tideglusib-argo',
    authors: 'Lovestone S, Boada M, Dubois B, et al.',
    year: 2015,
    title: 'A Phase II Trial of Tideglusib in Alzheimer\'s Disease',
    journal: 'Journal of Alzheimer\'s Disease',
    doi: '10.3233/JAD-141959',
    evidenceType: 'Phase III Trial',
    sampleSize: 306,
    keyFinding: 'Tideglusib at 1000 mg/day showed significant CSF pTau reduction and stabilization of hippocampal atrophy rate. Post-hoc mild AD subgroup showed cognitive benefit.',
    relevanceScore: 0.84,
    compoundIds: ['tc-tideglusib']
  },
  {
    id: 'ev-trem2-al002',
    authors: 'Lewcock JW, Schlepckow K, DiMaio JM, et al.',
    year: 2022,
    title: 'Emerging Microglia Biology Defines Novel Therapeutic Approaches for Alzheimer\'s Disease',
    journal: 'Neuron',
    doi: '10.1016/j.neuron.2020.09.029',
    evidenceType: 'Mechanistic Study',
    keyFinding: 'TREM2 agonist antibodies restored DAM microglial phenotype, increased plaque-surrounding microglial density 3.4-fold, and reduced soluble Aβ levels by 42% in 5xFAD mouse models.',
    relevanceScore: 0.88,
    compoundIds: ['tc-al002']
  },
  {
    id: 'ev-donepezil-cochrane',
    authors: 'Birks JS, Harvey RJ.',
    year: 2018,
    title: 'Donepezil for dementia due to Alzheimer\'s disease',
    journal: 'Cochrane Database of Systematic Reviews',
    doi: '10.1002/14651858.CD001190',
    evidenceType: 'Meta-analysis',
    sampleSize: 7221,
    keyFinding: 'Donepezil provides statistically significant and clinically meaningful improvements in cognition (MMSE +1.0–2.7 points) and global function across mild-to-severe AD at 24 weeks.',
    relevanceScore: 0.95,
    compoundIds: ['tc-donepezil']
  },
  {
    id: 'ev-curcumin-meta',
    authors: 'Saeed AA, Huber J, Krogager et al.',
    year: 2022,
    title: 'Nanoformulated Curcumin for Alzheimer\'s Disease: Efficacy in APP/PS1 Models',
    journal: 'ACS Chemical Neuroscience',
    doi: '10.1021/acschemneuro.2c00416',
    evidenceType: 'Preclinical',
    keyFinding: 'Curcumin-NLC achieved 12× higher brain concentrations than free curcumin, reduced Aβ plaque load by 48%, suppressed hippocampal NF-κB by 61%, and improved Morris Water Maze performance by 37% in APP/PS1 mice.',
    relevanceScore: 0.79,
    compoundIds: ['tc-curcumin-nanoform']
  },
  {
    id: 'ev-apoe4-amyloid',
    authors: 'Castellano JM, Kim J, Stewart FR, et al.',
    year: 2011,
    title: 'Human apoE Isoforms Differentially Regulate Brain Amyloid-β Peptide Clearance',
    journal: 'Science Translational Medicine',
    doi: '10.1126/scitranslmed.3002156',
    evidenceType: 'Mechanistic Study',
    keyFinding: 'ApoE4 impairs Aβ clearance via ISF transport (2.6× slower than ApoE3) and receptor-mediated endocytosis, mechanistically linking APOE genotype to amyloid burden.',
    relevanceScore: 0.88,
    compoundIds: ['tc-lecanemab', 'tc-verubecestat']
  },
  {
    id: 'ev-combination-rationale',
    authors: 'Cummings J, Ritter A, Rothenberg K.',
    year: 2019,
    title: 'Combination Therapy Development in Alzheimer\'s Disease',
    journal: 'Journal of Alzheimer\'s Disease',
    doi: '10.3233/JAD-181261',
    evidenceType: 'Observational',
    keyFinding: 'Combination regimens targeting orthogonal pathological mechanisms (amyloid + tau + neuroinflammation) show >40% additive benefit prediction in simulation models and are increasingly supported by heterogeneous response data.',
    relevanceScore: 0.82,
    compoundIds: ['tc-lecanemab', 'tc-tideglusib', 'tc-al002', 'tc-verubecestat', 'tc-donepezil', 'tc-curcumin-nanoform']
  }
];

export function getRelevantEvidence(compoundIds: string[]): ScientificEvidence[] {
  return SCIENTIFIC_EVIDENCE.filter(ev =>
    ev.compoundIds.some(cid => compoundIds.includes(cid)) ||
    (compoundIds.length > 1 && ev.id === 'ev-combination-rationale')
  ).sort((a, b) => b.relevanceScore - a.relevanceScore);
}
