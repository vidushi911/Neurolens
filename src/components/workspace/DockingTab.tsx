import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { AnalysisState } from '../../types';
import {
  PATIENT_PROFILES,
  BIOLOGICAL_FACTORS,
  THERAPEUTIC_COMPOUNDS,
  getPathwayEffects,
  getPatientContextualEffects,
  getBenefitsAndRisks,
  getRelevantEvidence,
  type TherapeuticCompound,
  type PatientProfile,
  type BiologicalFactor,
  type PathwayEffect,
  type PatientContextualEffect,
  type BenefitRisk,
  type ScientificEvidence
} from '../../data/therapeuticSimulatorData';
import {
  ShieldAlert,
  ChevronDown,
  ChevronRight,
  Play,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Activity,
  Zap,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  Brain,
  Dna,
  FlaskConical,
  BookOpen,
  User,
  Layers,
  BarChart3,
  Sparkles,
  Info,
  ArrowRight,
  Clock,
  Check
} from 'lucide-react';

interface DockingTabProps {
  state: AnalysisState;
  onOpenGeneModal?: (symbol: string) => void;
}

// ─── Mini SVG Radial Gauge ────────────────────────────────────────────────────
const RadialGauge: React.FC<{ value: number; max?: number; label: string; colorClass: string; size?: number }> = ({
  value, max = 100, label, colorClass, size = 80
}) => {
  const pct = Math.min(1, value / max);
  const radius = (size - 12) / 2;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - pct * 0.75); // 270° arc
  const strokeColor = colorClass.includes('violet') ? '#7c3aed' :
    colorClass.includes('sky') ? '#0284c7' :
    colorClass.includes('amber') ? '#d97706' :
    colorClass.includes('emerald') ? '#059669' :
    colorClass.includes('rose') ? '#e11d48' : '#f97316';

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-[135deg]">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={strokeColor} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
          strokeDashoffset={-circ * 0.25 + dashOffset - circ * 0.75 + circ * pct * 0.75}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
      </svg>
      <span className="text-[10px] font-mono font-bold text-[#38251E] -mt-1">{value}</span>
      <span className="text-[9px] text-[#795C4A] text-center leading-tight">{label}</span>
    </div>
  );
};

// ─── Horizontal Progress Bar ──────────────────────────────────────────────────
const PathwayBar: React.FC<{ pathway: PathwayEffect; animate: boolean }> = ({ pathway, animate }) => {
  const [rendered, setRendered] = useState(false);
  useEffect(() => {
    if (animate) setTimeout(() => setRendered(true), 150);
  }, [animate]);

  const isDown = pathway.direction === 'downregulated';
  const isUp = pathway.direction === 'upregulated';

  const baseColor = 'bg-slate-200';
  const predictedColor = isDown
    ? 'bg-emerald-500'
    : isUp
    ? 'bg-[#F5EFE6]0'
    : 'bg-sky-400';

  const changeAbs = Math.abs(pathway.predictedActivity - pathway.baselineActivity);
  const changeSign = pathway.predictedActivity > pathway.baselineActivity ? '+' : '-';

  const categoryColors: Record<string, string> = {
    'Amyloidogenesis': 'bg-violet-100 text-violet-800 border-[#D6C2AD]',
    'Tauopathy': 'bg-amber-100 text-amber-800 border-amber-200',
    'Neuroinflammation': 'bg-rose-100 text-rose-800 border-rose-200',
    'Neurotransmission': 'bg-[#EFE4D6] text-sky-800 border-[#D6C2AD]',
    'Bioenergetics': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Innate Immunity': 'bg-orange-100 text-orange-800 border-orange-200',
    'Neuroplasticity': 'bg-[#EFE4D6] text-indigo-800 border-[#D6C2AD]',
  };

  return (
    <div className="space-y-2 p-4 rounded-xl bg-[#F5EFE6] border border-[#D6C2AD] hover:border-[#B79A70] transition-colors">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${categoryColors[pathway.category] || 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]'}`}>
            {pathway.category}
          </span>
          <span className="text-xs font-bold text-[#38251E]">{pathway.pathwayName}</span>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className={`font-mono font-bold ${isDown ? 'text-emerald-700' : 'text-[#52382C]'}`}>
            {changeSign}{changeAbs}%
          </span>
          <span className="text-[#A58A76]">·</span>
          <span className="text-[#795C4A]">{Math.round(pathway.confidence * 100)}% confidence</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-mono text-[#A58A76] w-10 text-right shrink-0">
          {pathway.baselineActivity}%
        </span>
        <div className="relative flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`absolute left-0 top-0 h-full rounded-full opacity-50 ${baseColor}`}
            style={{ width: `${pathway.baselineActivity}%` }}
          />
          <div
            className={`absolute left-0 top-0 h-full rounded-full ${predictedColor} transition-all duration-700 ease-out`}
            style={{ width: `${rendered ? pathway.predictedActivity : pathway.baselineActivity}%` }}
          />
        </div>
        <span className="text-[10px] font-mono text-[#52382C] font-bold w-10 shrink-0">
          → {pathway.predictedActivity}%
        </span>
      </div>
      <div className="flex items-start gap-1.5 text-[11px] text-[#795C4A] leading-relaxed pt-0.5">
        <Info className="w-3 h-3 shrink-0 mt-0.5 text-[#A58A76]" />
        <span>{pathway.mechanisticNote}</span>
      </div>
      <div className="flex flex-wrap gap-1 pt-0.5">
        {pathway.genesAffected.slice(0, 5).map(g => (
          <span key={g} className="text-[9px] font-mono px-1.5 py-0.5 bg-[#FBF8F2] border border-[#D6C2AD] rounded text-[#52382C]">{g}</span>
        ))}
      </div>
    </div>
  );
};

// ─── Biomarker Change Card ────────────────────────────────────────────────────
const BiomarkerCard: React.FC<{ effect: PatientContextualEffect; animate: boolean }> = ({ effect, animate }) => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (animate) setTimeout(() => setShown(true), 200);
  }, [animate]);

  const isImprove = effect.direction === 'improve';
  const isWorsen = effect.direction === 'worsen';

  const directionIcon = isImprove
    ? <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
    : isWorsen
    ? <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
    : <Minus className="w-3.5 h-3.5 text-[#A58A76]" />;

  const changeStr = effect.predictedChange > 0
    ? `+${effect.predictedChange}`
    : `${effect.predictedChange}`;

  const changeColor = isImprove ? 'text-emerald-700' : isWorsen ? 'text-rose-700' : 'text-[#795C4A]';

  const domainColors: Record<string, string> = {
    'CSF Biomarker': 'bg-[#F5EFE6] border-[#D6C2AD]',
    'Neuroimaging': 'bg-[#F5EFE6] border-[#D6C2AD]',
    'Cognitive Assessment': 'bg-emerald-50 border-emerald-200',
    'Plasma Biomarker': 'bg-amber-50 border-amber-200',
  };

  const confidenceFill = shown ? effect.confidence * 100 : 0;

  return (
    <div className={`p-4 rounded-xl border space-y-3 ${domainColors[effect.domain] || 'bg-[#F5EFE6] border-[#D6C2AD]'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[9px] font-mono font-bold text-[#A58A76] uppercase tracking-wider">{effect.domain}</div>
          <div className="text-xs font-bold text-[#38251E] mt-0.5">{effect.biomarkerName}</div>
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${changeColor}`}>
          {directionIcon}
          <span>{changeStr} {effect.unit}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 text-[11px]">
        <div className="space-y-0.5">
          <div className="text-[#A58A76]">Baseline</div>
          <div className="font-mono font-bold text-[#52382C]">{effect.baselineValue} {effect.unit}</div>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
        <div className="space-y-0.5">
          <div className="text-[#A58A76]">Predicted ({effect.timeframeMonths}mo)</div>
          <div className={`font-mono font-bold ${isImprove ? 'text-emerald-700' : isWorsen ? 'text-rose-700' : 'text-[#52382C]'}`}>
            {effect.predictedValue} {effect.unit}
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-[#A58A76]">
          <span>Model confidence</span>
          <span className="font-mono font-semibold">{Math.round(effect.confidence * 100)}%</span>
        </div>
        <div className="h-1.5 bg-[#FBF8F2]/70 rounded-full overflow-hidden border border-[#D6C2AD]">
          <div
            className="h-full bg-slate-600 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${confidenceFill}%` }}
          />
        </div>
      </div>
    </div>
  );
};

// ─── Benefit/Risk Card ────────────────────────────────────────────────────────
const BenefitRiskCard: React.FC<{ item: BenefitRisk }> = ({ item }) => {
  const [expanded, setExpanded] = useState(false);
  const isBenefit = item.type === 'benefit';

  const severityLabel = item.severity === 'high' ? 'HIGH' : item.severity === 'moderate' ? 'MOD' : 'LOW';
  const severityColor = isBenefit
    ? item.severity === 'high' ? 'text-emerald-700 bg-emerald-100 border-emerald-200'
      : item.severity === 'moderate' ? 'text-teal-700 bg-teal-100 border-teal-200'
      : 'text-[#52382C] bg-[#EFE4D6] border-[#D6C2AD]'
    : item.severity === 'high' ? 'text-rose-700 bg-rose-100 border-rose-200'
      : item.severity === 'moderate' ? 'text-amber-700 bg-amber-100 border-amber-200'
      : 'text-[#52382C] bg-[#EFE4D6] border-[#D6C2AD]';

  const borderColor = isBenefit
    ? item.severity === 'high' ? 'border-l-emerald-400' : 'border-l-teal-400'
    : item.severity === 'high' ? 'border-l-rose-400' : item.severity === 'moderate' ? 'border-l-amber-400' : 'border-l-slate-300';

  const probPercent = Math.round(item.probability * 100);

  return (
    <div className={`rounded-xl border border-[#D6C2AD] border-l-4 ${borderColor} bg-[#FBF8F2] overflow-hidden`}>
      <button
        className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-[#F5EFE6] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${isBenefit ? 'bg-emerald-100' : 'bg-rose-100'}`}>
            {isBenefit
              ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              : <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            }
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#38251E]">{item.title}</span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${severityColor}`}>
                {severityLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-1.5 w-24 bg-[#EFE4D6] rounded-full overflow-hidden border border-[#D6C2AD]">
                <div
                  className={`h-full rounded-full ${isBenefit ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  style={{ width: `${probPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-[#795C4A]">{probPercent}% probability</span>
            </div>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-[#A58A76] shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div className="px-4 pb-4 space-y-2 border-t border-slate-100 bg-[#F5EFE6]">
          <p className="text-xs text-[#52382C] leading-relaxed pt-3">{item.description}</p>
          <div className="text-[11px] space-y-1">
            <span className="font-bold text-[#52382C] block">Mechanistic Basis:</span>
            <p className="text-[#795C4A] leading-relaxed">{item.mechanisticBasis}</p>
          </div>
          {item.patientSpecificity && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
              <User className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{item.patientSpecificity}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Evidence Card ────────────────────────────────────────────────────────────
const EvidenceCard: React.FC<{ ev: ScientificEvidence }> = ({ ev }) => {
  const typeColors: Record<string, string> = {
    'RCT': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Phase III Trial': 'bg-violet-100 text-violet-800 border-[#D6C2AD]',
    'Meta-analysis': 'bg-[#EFE4D6] text-sky-800 border-[#D6C2AD]',
    'Preclinical': 'bg-amber-100 text-amber-800 border-amber-200',
    'Observational': 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]',
    'Mechanistic Study': 'bg-rose-100 text-rose-800 border-rose-200',
  };

  return (
    <div className="p-4 rounded-xl bg-[#FBF8F2] border border-[#D6C2AD] space-y-2.5 hover:border-[#B79A70] transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${typeColors[ev.evidenceType] || 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]'}`}>
              {ev.evidenceType}
            </span>
            {ev.sampleSize && (
              <span className="text-[9px] text-[#A58A76] font-mono">n = {ev.sampleSize.toLocaleString()}</span>
            )}
            <span className="text-[9px] text-[#A58A76] font-mono">{ev.year}</span>
          </div>
          <h4 className="text-xs font-bold text-[#38251E] leading-snug">{ev.title}</h4>
          <p className="text-[11px] text-[#795C4A] mt-0.5">{ev.authors}</p>
          <p className="text-[11px] italic text-[#52382C] font-medium">{ev.journal}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="h-8 w-8 relative">
            <svg viewBox="0 0 32 32" className="w-full h-full">
              <circle cx="16" cy="16" r="13" fill="none" stroke="#e2e8f0" strokeWidth="3" />
              <circle cx="16" cy="16" r="13" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 13 * ev.relevanceScore} ${2 * Math.PI * 13 * (1 - ev.relevanceScore)}`}
                strokeDashoffset={2 * Math.PI * 13 * 0.25} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-mono font-bold text-[#52382C]">
              {Math.round(ev.relevanceScore * 100)}
            </span>
          </div>
          <span className="text-[8px] text-[#A58A76] text-center leading-tight">relevance</span>
        </div>
      </div>
      <div className="p-2.5 rounded-lg bg-[#F5EFE6] border border-slate-100 text-[11px] text-[#52382C] leading-relaxed">
        <strong className="text-[#38251E]">Key Finding: </strong>{ev.keyFinding}
      </div>
      <a
        href={`https://doi.org/${ev.doi}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[10px] font-mono text-[#52382C] hover:text-sky-900 transition-colors"
      >
        <ExternalLink className="w-3 h-3" />
        DOI: {ev.doi}
      </a>
    </div>
  );
};

// ─── Section Step Header ──────────────────────────────────────────────────────
const StepHeader: React.FC<{
  step: number;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active?: boolean;
}> = ({ step, icon, title, subtitle, active = false }) => (
  <div className={`flex items-center gap-3 pb-4 border-b ${active ? 'border-[#D6C2AD]' : 'border-slate-100'}`}>
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
      active
        ? 'bg-[#52382C] border-[#52382C] text-white shadow-md shadow-blue-200'
        : 'bg-[#EFE4D6] border-[#D6C2AD] text-[#52382C]'
    }`}>
      {icon}
    </div>
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <span className="text-[9px] font-mono font-bold text-[#A58A76] uppercase tracking-widest">Step {step.toString().padStart(2, '0')}</span>
      </div>
      <h2 className="text-sm font-bold text-[#38251E] leading-tight">{title}</h2>
    </div>
    <p className="text-[11px] text-[#795C4A] max-w-xs text-right hidden md:block">{subtitle}</p>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export const DockingTab: React.FC<DockingTabProps> = ({ state, onOpenGeneModal }) => {
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_PROFILES[0].id);
  const [selectedCompoundIds, setSelectedCompoundIds] = useState<string[]>([]);
  const [simulationRan, setSimulationRan] = useState<boolean>(false);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('patient');
  const [showPathwayDetails, setShowPathwayDetails] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const selectedPatient = useMemo(() =>
    PATIENT_PROFILES.find(p => p.id === selectedPatientId) || PATIENT_PROFILES[0],
    [selectedPatientId]
  );

  const biologicalFactors = useMemo(() =>
    BIOLOGICAL_FACTORS[selectedPatientId] || [],
    [selectedPatientId]
  );

  const pathwayEffects = useMemo(() => {
    if (!simulationRan || selectedCompoundIds.length === 0) return [];
    return getPathwayEffects(selectedCompoundIds, selectedPatientId);
  }, [simulationRan, selectedCompoundIds, selectedPatientId]);

  const contextualEffects = useMemo(() => {
    if (!simulationRan || selectedCompoundIds.length === 0) return [];
    return getPatientContextualEffects(selectedCompoundIds, selectedPatientId);
  }, [simulationRan, selectedCompoundIds, selectedPatientId]);

  const benefitsRisks = useMemo(() => {
    if (!simulationRan || selectedCompoundIds.length === 0) return [];
    return getBenefitsAndRisks(selectedCompoundIds, selectedPatientId);
  }, [simulationRan, selectedCompoundIds, selectedPatientId]);

  const evidence = useMemo(() => {
    if (!simulationRan || selectedCompoundIds.length === 0) return [];
    return getRelevantEvidence(selectedCompoundIds);
  }, [simulationRan, selectedCompoundIds]);

  const toggleCompound = useCallback((id: string) => {
    setSelectedCompoundIds(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
    setSimulationRan(false);
  }, []);

  const handlePatientChange = (patientId: string) => {
    setSelectedPatientId(patientId);
    setSimulationRan(false);
    setSelectedCompoundIds([]);
  };

  const handleRunSimulation = () => {
    if (selectedCompoundIds.length === 0) return;
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      setSimulationRan(true);
      setShowPathwayDetails(false);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => setShowPathwayDetails(true), 300);
      }, 150);
    }, 1800);
  };

  const selectedCompounds = useMemo(() =>
    THERAPEUTIC_COMPOUNDS.filter(c => selectedCompoundIds.includes(c.id)),
    [selectedCompoundIds]
  );

  const stageColor: Record<string, string> = {
    'FDA Approved': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Phase III': 'bg-[#EFE4D6] text-sky-800 border-[#D6C2AD]',
    'Phase II': 'bg-violet-100 text-violet-800 border-[#D6C2AD]',
    'Phase I': 'bg-amber-100 text-amber-800 border-amber-200',
    'Preclinical': 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]',
  };

  const benefits = benefitsRisks.filter(r => r.type === 'benefit');
  const risks = benefitsRisks.filter(r => r.type === 'risk');

  // Category icon map
  const catIcon = (cat: string) => {
    if (cat === 'Amyloid') return <Zap className="w-3 h-3" />;
    if (cat === 'Tau') return <Activity className="w-3 h-3" />;
    if (cat === 'Neuroinflammation') return <Brain className="w-3 h-3" />;
    if (cat === 'Synaptic') return <Layers className="w-3 h-3" />;
    if (cat === 'Lipid/ApoE') return <Dna className="w-3 h-3" />;
    return <Sparkles className="w-3 h-3" />;
  };

  const catColor: Record<string, string> = {
    'Amyloid': 'bg-violet-100 text-[#52382C] border-[#D6C2AD]',
    'Tau': 'bg-amber-100 text-amber-700 border-amber-200',
    'Neuroinflammation': 'bg-rose-100 text-rose-700 border-rose-200',
    'Synaptic': 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]',
    'Lipid/ApoE': 'bg-[#EFE4D6] text-[#52382C] border-[#D6C2AD]',
    'Oxidative Stress': 'bg-orange-100 text-orange-700 border-orange-200',
  };

  const stageStroke: Record<string, string> = {
    'MCI': '#7c3aed',
    'Early AD': '#d97706',
    'Moderate AD': '#dc2626',
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-20 font-sans">

      {/* ── PAGE HEADER ──────────────────────────────────────────────── */}
      <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs overflow-hidden">
        <div className="px-6 pt-6 pb-0">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#52382C] flex items-center justify-center shadow-md shadow-blue-200/50">
                <FlaskConical className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-[10px] font-mono font-bold text-[#52382C] uppercase tracking-widest">
                  NeuroLens Precision Medicine Platform
                </div>
                <h1 className="text-xl font-bold text-[#38251E] leading-tight tracking-tight">
                  Therapeutic Response Simulator
                </h1>
                <p className="text-xs text-[#795C4A] mt-0.5">
                  Patient-contextualized drug–target interaction modeling · Pathway-level response prediction
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-mono font-bold border border-emerald-200">
                Multi-target Modeling
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#F5EFE6] text-violet-800 text-[10px] font-mono font-bold border border-[#D6C2AD]">
                Pathway Analysis Engine
              </span>
            </div>
          </div>
        </div>

        {/* Journey Steps */}
        <div className="px-6 py-4 mt-4 border-t border-slate-100 overflow-x-auto">
          <div className="flex items-center gap-0 min-w-max">
            {[
              { label: 'Patient', icon: User },
              { label: 'Biology', icon: Brain },
              { label: 'Compounds', icon: FlaskConical },
              { label: 'Drug–Target', icon: Target },
              { label: 'Pathways', icon: Activity },
              { label: 'Prediction', icon: BarChart3 },
              { label: 'Benefit/Risk', icon: CheckCircle2 },
              { label: 'Evidence', icon: BookOpen },
            ].map((step, i) => (
              <React.Fragment key={step.label}>
                <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                  simulationRan && i > 2
                    ? 'text-[#52382C] bg-[#F5EFE6]'
                    : i <= 2 ? 'text-[#52382C] bg-[#EFE4D6]' : 'text-[#A58A76]'
                }`}>
                  <step.icon className="w-3 h-3 shrink-0" />
                  <span>{step.label}</span>
                </div>
                {i < 7 && (
                  <ChevronRight className={`w-3 h-3 shrink-0 ${simulationRan && i >= 2 ? 'text-[#52382C]' : 'text-slate-300'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mx-6 mb-6 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-900 leading-relaxed">
            <strong>Research Use Only (RUO).</strong> All simulated drug–target interactions, pathway activity predictions, biomarker change estimates, and patient-contextualized effects are computational models intended strictly to support hypothesis generation and research prioritization. They do not constitute clinical, diagnostic, or treatment recommendations.
          </p>
        </div>
      </div>

      {/* ── STEP 1: PATIENT PROFILE ──────────────────────────────────── */}
      <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
        <StepHeader
          step={1}
          icon={<User className="w-4 h-4" />}
          title="Patient Biological Profile"
          subtitle="Select a representative Alzheimer's patient profile to anchor the simulation"
          active
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PATIENT_PROFILES.map(patient => {
            const isSelected = selectedPatientId === patient.id;
            const stageColors: Record<string, string> = {
              'MCI': 'text-[#52382C]',
              'Early AD': 'text-amber-700',
              'Moderate AD': 'text-rose-700',
            };
            const stageBg: Record<string, string> = {
              'MCI': 'bg-[#F5EFE6] border-violet-300',
              'Early AD': 'bg-amber-50 border-amber-300',
              'Moderate AD': 'bg-rose-50 border-rose-300',
            };
            return (
              <button
                key={patient.id}
                onClick={() => handlePatientChange(patient.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all space-y-3 ${
                  isSelected
                    ? `${stageBg[patient.stage]} shadow-md`
                    : 'border-[#D6C2AD] hover:border-[#B79A70] bg-[#F5EFE6]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className={`text-[10px] font-mono font-bold uppercase tracking-wider ${stageColors[patient.stage]}`}>
                      {patient.stage}
                    </div>
                    <div className="text-sm font-bold text-[#38251E] mt-0.5 leading-tight">{patient.label}</div>
                  </div>
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#52382C] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="space-y-0.5">
                    <div className="text-[#A58A76]">APOE Genotype</div>
                    <div className="font-mono font-bold text-[#38251E]">{patient.apoeGenotype}</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[#A58A76]">MMSE</div>
                    <div className="font-mono font-bold text-[#38251E]">{patient.mmseScore}/30</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[#A58A76]">Age</div>
                    <div className="font-mono font-bold text-[#38251E]">{patient.age} yrs</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[#A58A76]">Amyloid PET</div>
                    <div className="font-mono font-bold text-[#38251E]">{patient.amyloidPETSUVR} SUVR</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Patient Detail */}
        <div className="p-5 rounded-xl bg-[#F5EFE6] border border-[#D6C2AD] space-y-4">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <div className="text-[10px] font-mono font-bold text-[#A58A76] uppercase tracking-wider">Profile Description</div>
              <p className="text-xs text-[#52382C] leading-relaxed">{selectedPatient.description}</p>
            </div>
            <div className="space-y-2 shrink-0">
              <div className="text-[10px] font-mono font-bold text-[#A58A76] uppercase tracking-wider">CSF Biomarkers</div>
              <div className="grid grid-cols-3 gap-2 text-[10px]">
                <div className="bg-[#FBF8F2] rounded-lg border border-[#D6C2AD] p-2 text-center">
                  <div className="font-mono font-bold text-[#38251E]">{selectedPatient.csfAbeta42}</div>
                  <div className="text-[#795C4A]">CSF Aβ42 (pg/mL)</div>
                </div>
                <div className="bg-[#FBF8F2] rounded-lg border border-[#D6C2AD] p-2 text-center">
                  <div className="font-mono font-bold text-[#38251E]">{selectedPatient.csfTau}</div>
                  <div className="text-[#795C4A]">Total Tau (pg/mL)</div>
                </div>
                <div className="bg-[#FBF8F2] rounded-lg border border-[#D6C2AD] p-2 text-center">
                  <div className="font-mono font-bold text-[#38251E]">{selectedPatient.csfPTau181}</div>
                  <div className="text-[#795C4A]">pTau-181 (pg/mL)</div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedPatient.keyFeatures.map(f => (
              <span key={f} className="inline-flex items-center gap-1 text-[10px] px-2 py-1 bg-[#FBF8F2] border border-[#D6C2AD] rounded-lg text-[#52382C] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#52382C] shrink-0" />
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── STEP 2: BIOLOGICAL FACTORS ──────────────────────────────── */}
      <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
        <StepHeader
          step={2}
          icon={<Brain className="w-4 h-4" />}
          title="Disease Biological Profile"
          subtitle="Major pathological mechanisms active in this patient profile"
          active
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {biologicalFactors.map(factor => (
            <div key={factor.id} className={`p-4 rounded-xl border space-y-3 ${catColor[factor.category]?.replace('text-', 'border-').split(' ')[0] || 'border-[#D6C2AD]'} bg-[#FBF8F2] border`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${catColor[factor.category]}`}>
                    {catIcon(factor.category)}{factor.category}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span className="text-[#795C4A] font-mono">Severity:</span>
                  <span className={`font-mono font-bold ${factor.severity >= 80 ? 'text-rose-700' : factor.severity >= 60 ? 'text-amber-700' : 'text-[#52382C]'}`}>
                    {factor.severity}/100
                  </span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#38251E]">{factor.name}</h3>
                <p className="text-[11px] text-[#795C4A] mt-1 leading-relaxed">{factor.description}</p>
              </div>
              <div className="h-2 bg-[#EFE4D6] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    factor.severity >= 80 ? 'bg-rose-500' : factor.severity >= 60 ? 'bg-amber-500' : 'bg-[#F5EFE6]0'
                  }`}
                  style={{ width: `${factor.severity}%` }}
                />
              </div>
              <div className="space-y-1 text-[10px]">
                <div className="flex gap-1 flex-wrap">
                  {factor.geneDrivers.map(g => (
                    <button
                      key={g}
                      onClick={() => onOpenGeneModal?.(g)}
                      className="px-1.5 py-0.5 font-mono bg-[#FBF8F2] border border-[#D6C2AD] rounded text-[#52382C] hover:bg-[#EFE4D6] hover:border-[#B79A70] transition-colors"
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <p className="text-[#795C4A] italic">{factor.clinicalCorrelate}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── STEP 3: THERAPEUTIC OPTIONS ──────────────────────────────── */}
      <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
        <StepHeader
          step={3}
          icon={<FlaskConical className="w-4 h-4" />}
          title="Therapeutic Compound Selection"
          subtitle="Select one or more compounds to simulate in combination or individually"
          active
        />

        <div className="p-3 rounded-xl bg-[#F5EFE6] border border-blue-100 text-[11px] text-blue-800 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#795C4A] shrink-0" />
          <span>Select any combination of compounds to simulate a polypharmacy regimen. Multi-target approaches model synergistic and additive pathway effects.</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THERAPEUTIC_COMPOUNDS.map(compound => {
            const isSelected = selectedCompoundIds.includes(compound.id);
            return (
              <button
                key={compound.id}
                onClick={() => toggleCompound(compound.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all space-y-3 group ${
                  isSelected
                    ? `${compound.colorScheme.bg} ${compound.colorScheme.border} shadow-md`
                    : 'border-[#D6C2AD] hover:border-[#B79A70] bg-[#FBF8F2]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${stageColor[compound.clinicalStage]}`}>
                      {compound.clinicalStage}
                    </div>
                    <h3 className={`text-sm font-bold mt-1 ${isSelected ? compound.colorScheme.text : 'text-[#38251E]'}`}>
                      {compound.name}
                    </h3>
                    <p className="text-[10px] text-[#795C4A]">{compound.class}</p>
                  </div>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                    isSelected
                      ? `${compound.colorScheme.accent} border-transparent`
                      : 'border-[#B79A70] group-hover:border-slate-400'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                </div>

                <p className="text-[10px] text-[#52382C] leading-relaxed">{compound.tagline}</p>

                <div className="flex flex-wrap gap-1">
                  {compound.primaryTargets.slice(0, 3).map(t => (
                    <span key={t} className="text-[9px] font-mono px-1.5 py-0.5 bg-[#FBF8F2] border border-[#D6C2AD] rounded text-[#52382C]">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${compound.bbb ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    <span className="text-[#795C4A]">BBB {compound.bbb ? 'Penetrant' : 'Limited'}</span>
                  </div>
                  <span className={`font-mono font-bold ${isSelected ? compound.colorScheme.text : 'text-[#52382C]'}`}>
                    Score: {compound.screeningScore}/100
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Simulate Button */}
        <div className={`flex items-center justify-between gap-4 p-4 rounded-xl ${
          selectedCompoundIds.length > 0 ? 'bg-[#52382C]/5 border border-[#52382C]/20' : 'bg-[#F5EFE6] border border-[#D6C2AD]'
        }`}>
          <div>
            {selectedCompoundIds.length === 0 ? (
              <p className="text-xs text-[#A58A76]">Select at least one compound to run the simulation.</p>
            ) : (
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#38251E]">
                  {selectedCompoundIds.length} compound{selectedCompoundIds.length > 1 ? 's' : ''} selected
                  {selectedCompoundIds.length > 1 ? ' — combination regimen' : ''}
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  {selectedCompounds.map(c => (
                    <span key={c.id} className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${c.colorScheme.bg} ${c.colorScheme.border} ${c.colorScheme.text}`}>
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={handleRunSimulation}
            disabled={selectedCompoundIds.length === 0 || isSimulating}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-[#52382C] hover:bg-[#2C489D] text-white shadow-md shadow-blue-200 active:scale-95"
          >
            {isSimulating ? (
              <>
                <Activity className="w-4 h-4 animate-spin" />
                <span>Simulating Therapeutic Response...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Therapeutic Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── SIMULATION RESULTS ──────────────────────────────────────── */}
      {simulationRan && (
        <div ref={resultsRef} className="space-y-6 animate-fade-in">

          {/* ── STEP 4: DRUG–TARGET INTERACTION ──────────────────────── */}
          <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
            <StepHeader
              step={4}
              icon={<Target className="w-4 h-4" />}
              title="Drug–Target Interaction Profile"
              subtitle="Binding energy, specificity, and pharmacological properties for selected compounds"
              active
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {selectedCompounds.map(compound => {
                const bindings = Object.entries(compound.bindingEnergy);
                return (
                  <div key={compound.id} className={`p-5 rounded-xl border space-y-4 ${compound.colorScheme.bg} ${compound.colorScheme.border}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className={`text-sm font-bold ${compound.colorScheme.text}`}>{compound.name}</h3>
                        <p className="text-[11px] text-[#795C4A] mt-0.5">{compound.class}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${stageColor[compound.clinicalStage]}`}>
                          {compound.clinicalStage}
                        </span>
                        <span className="text-[10px] font-mono text-[#795C4A]">
                          t½ {compound.halfLifeHours}h
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#52382C] leading-relaxed">{compound.mechanism}</p>

                    {/* Binding Energy Bars */}
                    <div className="space-y-2">
                      <div className="text-[10px] font-mono font-bold text-[#795C4A] uppercase tracking-wider">
                        Binding Affinity (AutoDock Vina kcal/mol)
                      </div>
                      {bindings.map(([target, energy]) => {
                        const normalized = Math.min(100, (Math.abs(energy) / 14) * 100);
                        return (
                          <div key={target} className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <button
                                onClick={() => onOpenGeneModal?.(target)}
                                className={`font-mono font-bold ${compound.colorScheme.text} hover:underline`}
                              >
                                {target}
                              </button>
                              <span className="font-mono font-bold text-[#52382C]">{energy} kcal/mol</span>
                            </div>
                            <div className="h-2 bg-[#FBF8F2]/60 rounded-full overflow-hidden border border-[#D6C2AD]">
                              <div
                                className={`h-full rounded-full ${compound.colorScheme.accent}`}
                                style={{ width: `${normalized}%`, transition: 'width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Properties Grid */}
                    <div className="grid grid-cols-3 gap-2 text-[10px] pt-1">
                      {compound.lipinskiPass !== undefined && (
                        <div className="bg-[#FBF8F2]/60 rounded-lg p-2 text-center space-y-0.5">
                          <div className={`font-bold ${compound.lipinskiPass ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {compound.lipinskiPass ? 'PASS' : 'FAIL'}
                          </div>
                          <div className="text-[#A58A76]">Lipinski Ro5</div>
                        </div>
                      )}
                      <div className="bg-[#FBF8F2]/60 rounded-lg p-2 text-center space-y-0.5">
                        <div className={`font-bold ${compound.bbb ? 'text-emerald-700' : 'text-[#52382C]'}`}>
                          {compound.bbb ? 'YES' : 'NO'}
                        </div>
                        <div className="text-[#A58A76]">BBB Penetrant</div>
                      </div>
                      <div className="bg-[#FBF8F2]/60 rounded-lg p-2 text-center space-y-0.5">
                        <div className="font-bold text-[#38251E] font-mono">{compound.screeningScore}</div>
                        <div className="text-[#A58A76]">Screen Score</div>
                      </div>
                    </div>

                    {compound.molecularWeight < 2000 && (
                      <div className="grid grid-cols-5 gap-1 text-[9px] text-center font-mono">
                        <div className="bg-[#FBF8F2]/60 rounded p-1">
                          <div className="font-bold text-[#52382C]">{compound.molecularWeight}</div>
                          <div className="text-[#A58A76]">MW Da</div>
                        </div>
                        <div className="bg-[#FBF8F2]/60 rounded p-1">
                          <div className="font-bold text-[#52382C]">{compound.logP}</div>
                          <div className="text-[#A58A76]">logP</div>
                        </div>
                        <div className="bg-[#FBF8F2]/60 rounded p-1">
                          <div className="font-bold text-[#52382C]">{compound.hbd}</div>
                          <div className="text-[#A58A76]">HBD</div>
                        </div>
                        <div className="bg-[#FBF8F2]/60 rounded p-1">
                          <div className="font-bold text-[#52382C]">{compound.hba}</div>
                          <div className="text-[#A58A76]">HBA</div>
                        </div>
                        <div className="bg-[#FBF8F2]/60 rounded p-1">
                          <div className="font-bold text-[#52382C]">{compound.tpsa}</div>
                          <div className="text-[#A58A76]">TPSA Å²</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── STEP 5: PATHWAY RESPONSE ──────────────────────────────── */}
          <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
            <StepHeader
              step={5}
              icon={<Activity className="w-4 h-4" />}
              title="Pathway-Level Response Modeling"
              subtitle="Predicted modulation of 7 key Alzheimer's biological pathways"
              active
            />

            <div className="p-3.5 rounded-xl bg-[#F5EFE6] border border-[#D6C2AD] text-[11px] text-[#52382C] leading-relaxed">
              Pathway activity modeled from primary target binding affinities, downstream cascade activation coefficients, and cross-pathway crosstalk in the AD neuronal network.
              Confidence intervals estimated using Monte Carlo ensemble simulation across 5,000 parameter perturbations.
            </div>

            <div className="space-y-3">
              {pathwayEffects.map((pathway, i) => (
                <PathwayBar key={pathway.pathwayName} pathway={pathway} animate={showPathwayDetails} />
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-[10px] pt-1 flex-wrap">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-2 bg-slate-200 rounded-full opacity-50" />
                <span className="text-[#795C4A]">Baseline activity</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-2 bg-emerald-500 rounded-full" />
                <span className="text-[#795C4A]">Predicted (↓ pathological)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-2 bg-[#F5EFE6]0 rounded-full" />
                <span className="text-[#795C4A]">Predicted (↑ neuroprotective)</span>
              </div>
            </div>
          </div>

          {/* ── STEP 6: PATIENT-CONTEXTUALIZED PREDICTION ────────────── */}
          <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
            <StepHeader
              step={6}
              icon={<BarChart3 className="w-4 h-4" />}
              title="Patient-Contextualized Outcome Prediction"
              subtitle="Biomarker trajectory forecasts anchored to this patient's baseline profile"
              active
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {contextualEffects.map(effect => (
                <BiomarkerCard key={effect.biomarkerName} effect={effect} animate={showPathwayDetails} />
              ))}
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100 text-[11px] text-amber-900 flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>Predictions represent computational simulations calibrated against published clinical trial data and pharmacodynamic models. Individual patient response may vary substantially. All predictions should be validated against experimental measurements. RUO only.</span>
            </div>
          </div>

          {/* ── STEP 7: BENEFITS + RISKS ─────────────────────────────── */}
          <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
            <StepHeader
              step={7}
              icon={<CheckCircle2 className="w-4 h-4" />}
              title="Predicted Benefits & Potential Risks"
              subtitle="Patient-contextualized benefit/risk stratification for the selected therapeutic regimen"
              active
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-emerald-900">Predicted Benefits ({benefits.length})</h3>
                </div>
                {benefits.length === 0 ? (
                  <p className="text-xs text-[#A58A76] py-4 text-center">No benefit data available for selected compounds.</p>
                ) : (
                  benefits.map((b, i) => <BenefitRiskCard key={i} item={b} />)
                )}
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-rose-100">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-bold text-rose-900">Potential Risks ({risks.length})</h3>
                </div>
                {risks.length === 0 ? (
                  <p className="text-xs text-[#A58A76] py-4 text-center">No risk data available for selected compounds.</p>
                ) : (
                  risks.map((r, i) => <BenefitRiskCard key={i} item={r} />)
                )}
              </div>
            </div>
          </div>

          {/* ── STEP 8: SCIENTIFIC EVIDENCE ──────────────────────────── */}
          <div className="bg-[#FBF8F2] rounded-2xl border border-[#D6C2AD] shadow-xs p-6 space-y-5">
            <StepHeader
              step={8}
              icon={<BookOpen className="w-4 h-4" />}
              title="Scientific Evidence Base"
              subtitle="Primary literature, clinical trials, and mechanistic studies supporting this simulation"
              active
            />

            {evidence.length === 0 ? (
              <p className="text-xs text-[#A58A76] py-4 text-center">No evidence mapped for selected compounds.</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {evidence.map(ev => <EvidenceCard key={ev.id} ev={ev} />)}
              </div>
            )}

            <div className="mt-4 p-4 rounded-xl bg-[#F5EFE6] border border-[#D6C2AD] text-[11px] text-[#52382C] space-y-1 leading-relaxed">
              <p className="font-bold text-[#38251E]">Data Provenance & Simulation Methodology</p>
              <p>Binding affinities computed using AutoDock Vina scoring function adapted for Alzheimer's target proteins (BACE1, GSK3β, TREM2, APP, APOE). Pathway activity modeled via ODE-based kinetic cascades calibrated from published phosphoproteomics data (PhosphoSitePlus). Biomarker predictions derived from pharmacodynamic modeling anchored to CLARITY-AD, EPOCH, and ARGO trial data.</p>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
