import React from 'react';
import { HelpCircle, Layers, ArrowRight, Brain, CheckCircle2 } from 'lucide-react';

export const WhyExistsSection: React.FC = () => {
  return (
    <section
      className="relative py-20 px-4 sm:px-6 lg:px-8 border-b border-[#D6C2AD] overflow-hidden font-sans"
      style={{ backgroundColor: '#FFFFFF' }}
    >
      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left Column: The Problem Card */}
        <div className="p-8 rounded-3xl border border-[#D6C2AD] bg-[#F5F8FC] shadow-2xs space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono border font-bold bg-[#EFE4D6] text-sky-900 border-[#D6C2AD]">
            <HelpCircle className="w-3.5 h-3.5 text-[#52382C]" />
            <span>Beyond Black-Box Machine Learning</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#38251E] leading-tight">
            Classification without explanation is incomplete science.
          </h2>

          <p className="text-sm leading-relaxed text-[#52382C] font-normal">
            Machine-learning models can achieve high precision distinguishing Alzheimer's samples on NCBI datasets, but predictions alone do not tell researchers:
          </p>

          <ul className="space-y-3 text-xs text-[#52382C] font-medium">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#795C4A] shrink-0 mt-0.5" />
              <span>Which exact genes drove the model to evaluate an Alzheimer's-associated profile?</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#795C4A] shrink-0 mt-0.5" />
              <span>Did an altered gene push the prediction towards disease or control state?</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#795C4A] shrink-0 mt-0.5" />
              <span>Are model-ranked genes enriched in known microglial, amyloid, or neuroinflammatory pathways?</span>
            </li>
          </ul>
        </div>

        {/* Right Column: The Solution Card */}
        <div className="p-8 rounded-3xl border border-[#D6C2AD] bg-[#FBF8F2] space-y-6 shadow-2xs">
          <h3 className="text-lg font-bold flex items-center gap-2 text-[#38251E]">
            <Layers className="w-5 h-5 text-[#52382C]" />
            <span>The Explainable AI Continuum</span>
          </h3>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 rounded-xl border border-[#D6C2AD] bg-[#F5EFE6] flex items-center justify-between font-bold text-sky-950">
              <span>01. PREDICTION</span>
              <span className="text-[#52382C]">XGBoost ML Classifier</span>
            </div>
            <div className="flex justify-center text-[#52382C]">
              <ArrowRight className="w-4 h-4 rotate-90" />
            </div>
            <div className="p-3.5 rounded-xl border border-[#D6C2AD] bg-[#F5EFE6] flex items-center justify-between font-bold text-sky-950">
              <span>02. EXPLANATION</span>
              <span className="text-[#52382C]">TreeSHAP Driver Ranking</span>
            </div>
            <div className="flex justify-center text-[#52382C]">
              <ArrowRight className="w-4 h-4 rotate-90" />
            </div>
            <div className="p-3.5 rounded-xl border border-[#D6C2AD] bg-[#F5EFE6] flex items-center justify-between font-bold text-sky-950">
              <span>03. INTERPRETATION</span>
              <span className="text-[#52382C]">Enrichr &amp; 3D Docking</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed pt-2 border-t border-[#D6C2AD] text-[#52382C] font-normal">
            NeuroLens bridges computational statistics and molecular biology, enabling researchers to translate numerical weights directly into biological pathways and 3D target protein structures.
          </p>
        </div>
      </div>
    </section>
  );
};
