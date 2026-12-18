import React from 'react';

interface CoronalBrainVisualProps {
  /** Center X in parent SVG coordinate space (500 for desktop 1000w, 200 for mobile 400w) */
  cx: number;
  /** Center Y in parent SVG coordinate space */
  cy: number;
  /** Scale factor (1 for desktop, ~0.72 for mobile) */
  scale?: number;
}

/**
 * Coronal cross-section human brain with branching neuronal projections,
 * adapted to NeuroLens's Mocha × Espresso × Coffee × Cream palette.
 */
export const CoronalBrainVisual: React.FC<CoronalBrainVisualProps> = ({
  cx,
  cy,
  scale = 1,
}) => {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* ── Outer Cortical Grey Matter Silhouette (Left & Right Hemispheres) ── */}
      <path
        d="M 0 -116
           C -24 -124, -56 -116, -78 -98
           C -104 -86, -120 -58, -114 -28
           C -126 -2, -118 32, -96 52
           C -78 68, -48 72, -24 62
           C -12 58, -4 52, 0 46
           C 4 52, 12 58, 24 62
           C 48 72, 78 68, 96 52
           C 118 32, 126 -2, 114 -28
           C 120 -58, 104 -86, 78 -98
           C 56 -116, 24 -124, 0 -116 Z"
        fill="#8C6D58"
        stroke="#38251E"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* ── Cerebellum (Left & Right Folia Lobes) ── */}
      <path
        d="M -78 56 C -84 82, -52 104, -18 92 C -10 89, -6 82, -6 74 Z"
        fill="#795C4A"
        stroke="#38251E"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M 78 56 C 84 82, 52 104, 18 92 C 10 89, 6 82, 6 74 Z"
        fill="#795C4A"
        stroke="#38251E"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Cerebellar Folia Striations */}
      <g stroke="#38251E" strokeWidth="1.2" opacity="0.6" fill="none" strokeLinecap="round">
        <path d="M -72 68 Q -45 78 -14 70" />
        <path d="M -68 78 Q -42 88 -16 80" />
        <path d="M -56 88 Q -36 94 -20 88" />
        <path d="M 72 68 Q 45 78 14 70" />
        <path d="M 68 78 Q 42 88 16 80" />
        <path d="M 56 88 Q 36 94 20 88" />
      </g>

      {/* ── Brainstem (Pons & Medulla descending to trunk) ── */}
      <path
        d="M -22 52 C -24 72, -16 96, -12 128 L 12 128 C 16 96, 24 72, 22 52 Z"
        fill="#D6C2AD"
        stroke="#38251E"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M 0 56 L 0 126" stroke="#8C6D58" strokeWidth="1.6" opacity="0.7" />

      {/* ── Inner White Matter (Arborized Coronal Core) ── */}
      <path
        d="M -4 -98
           C -18 -104, -36 -96, -48 -84
           C -60 -92, -74 -82, -72 -66
           C -88 -66, -98 -50, -90 -34
           C -104 -26, -104 -6, -90 6
           C -100 22, -88 42, -70 40
           C -62 56, -40 58, -26 44
           C -16 40, -10 30, -8 18
           L 8 18
           C 10 30, 16 40, 26 44
           C 40 58, 62 56, 70 40
           C 88 42, 100 22, 90 6
           C 104 -6, 104 -26, 90 -34
           C 98 -50, 88 -66, 72 -66
           C 74 -82, 60 -92, 48 -84
           C 36 -96, 18 -104, 4 -98
           C 2 -78, 2 -66, 0 -58
           C -2 -66, -2 -78, -4 -98 Z"
        fill="#F5EFE6"
        stroke="#52382C"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* ── Longitudinal Fissure & Sulcal Folds ── */}
      <g stroke="#38251E" strokeWidth="1.8" fill="none" strokeLinecap="round">
        <path d="M 0 -116 L 0 -54" />
        <path d="M -38 -92 C -32 -78, -44 -68, -54 -62" />
        <path d="M 38 -92 C 32 -78, 44 -68, 54 -62" />
        <path d="M -86 -52 C -74 -48, -68 -36, -74 -24" />
        <path d="M 86 -52 C 74 -48, 68 -36, 74 -24" />
        <path d="M -94 -2 C -80 2, -72 14, -78 26" />
        <path d="M 94 -2 C 80 2, 72 14, 78 26" />
        <path d="M -52 46 C -46 34, -54 24, -66 24" />
        <path d="M 52 46 C 46 34, 54 24, 66 24" />
      </g>

      {/* ── Lateral Ventricles & Third Ventricle (Espresso Cavities) ── */}
      <path
        d="M -4 -44 C -18 -46, -34 -38, -36 -28 C -24 -26, -10 -28, -4 -22 Z"
        fill="#38251E"
      />
      <path
        d="M 4 -44 C 18 -46, 34 -38, 36 -28 C 24 -26, 10 -28, 4 -22 Z"
        fill="#38251E"
      />
      <path d="M -5 -18 L 5 -18 L 0 -2 Z" fill="#38251E" />

      {/* ── Thalamus & Basal Nuclei (Taupe/Mocha) ── */}
      <ellipse cx="-16" cy="-6" rx="10" ry="15" transform="rotate(-10 -16 -6)" fill="#C8B09A" stroke="#52382C" strokeWidth="1.4" />
      <ellipse cx="16" cy="-6" rx="10" ry="15" transform="rotate(10 16 -6)" fill="#C8B09A" stroke="#52382C" strokeWidth="1.4" />
      <path d="M -42 -22 C -46 -8, -44 10, -34 22" fill="none" stroke="#A58A76" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 42 -22 C 46 -8, 44 10, 34 22" fill="none" stroke="#A58A76" strokeWidth="2.4" strokeLinecap="round" />

      {/* ── Lateral & Brainstem Branching Neuronal Projections (Matching Reference) ── */}
      <g fill="none" stroke="#6E5A4F" strokeLinecap="round" strokeLinejoin="round">
        {/* Left Upper Arborized Tract */}
        <path d="M -14 54 C -18 20, -34 -4, -68 -14 C -106 -22, -142 -22, -184 -32" strokeWidth="2.4" />
        <path d="M -112 -20 C -136 -38, -158 -54, -182 -66" strokeWidth="1.8" />
        <path d="M -146 -46 C -156 -64, -162 -76, -164 -88" strokeWidth="1.3" />
        <path d="M -134 -24 C -160 -20, -186 -10, -210 -2" strokeWidth="1.6" />
        <path d="M -166 -28 C -184 -42, -200 -46, -216 -46" strokeWidth="1.3" />
        <path d="M -146 -26 C -166 -4, -180 12, -196 22" strokeWidth="1.3" />

        {/* Right Upper Arborized Tract */}
        <path d="M 14 54 C 18 20, 34 -4, 68 -14 C 106 -22, 142 -22, 184 -32" strokeWidth="2.4" />
        <path d="M 112 -20 C 136 -38, 158 -54, 182 -66" strokeWidth="1.8" />
        <path d="M 146 -46 C 156 -64, 162 -76, 164 -88" strokeWidth="1.3" />
        <path d="M 134 -24 C 160 -20, 186 -10, 210 -2" strokeWidth="1.6" />
        <path d="M 166 -28 C 184 -42, 200 -46, 216 -46" strokeWidth="1.3" />
        <path d="M 146 -26 C 166 -4, 180 12, 196 22" strokeWidth="1.3" />

        {/* Lower Brainstem Lateral Projections */}
        <path d="M -10 82 C -34 94, -68 102, -112 98" strokeWidth="1.9" />
        <path d="M -56 96 C -76 108, -94 114, -116 116" strokeWidth="1.3" />
        <path d="M 10 82 C 34 94, 68 102, 112 98" strokeWidth="1.9" />
        <path d="M 56 96 C 76 108, 94 114, 116 116" strokeWidth="1.3" />
      </g>

      {/* ── Subtle Synaptic Boutons / Soma Nodes ── */}
      <g fill="#FBF8F2" stroke="#52382C" strokeWidth="1.5">
        <circle cx="-12" cy="54" r="3" />
        <circle cx="12" cy="54" r="3" />
        <circle cx="-68" cy="-14" r="2.6" />
        <circle cx="68" cy="-14" r="2.6" />
        <circle cx="-184" cy="-32" r="2.4" className="neural-node-halo" />
        <circle cx="-182" cy="-66" r="2.2" />
        <circle cx="-164" cy="-88" r="2" />
        <circle cx="-210" cy="-2" r="2.2" />
        <circle cx="-216" cy="-46" r="2" />
        <circle cx="-196" cy="22" r="2" />
        <circle cx="184" cy="-32" r="2.4" className="neural-node-halo" />
        <circle cx="182" cy="-66" r="2.2" />
        <circle cx="164" cy="-88" r="2" />
        <circle cx="210" cy="-2" r="2.2" />
        <circle cx="216" cy="-46" r="2" />
        <circle cx="196" cy="22" r="2" />
        <circle cx="-112" cy="98" r="2.1" />
        <circle cx="112" cy="98" r="2.1" />
      </g>
    </g>
  );
};
