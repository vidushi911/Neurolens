import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowRight, Brain } from 'lucide-react';
import {
  NEURAL_TREE_CONFIG,
  NEURAL_BRAIN_INTRO,
  NEURAL_BRANCHES,
  NEURAL_FINAL_CTA,
} from '../data/neuralTreeContent';
import { WorkspaceTab } from './workspace/WorkspaceNav';

gsap.registerPlugin(ScrollTrigger);

interface NeuralTreeLandingProps {
  onOpenWorkbench: (tab?: WorkspaceTab) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const rangeProgress = (p: number, start: number, end: number) =>
  clamp01((p - start) / Math.max(0.0001, end - start));

// ============================================================================
// DESKTOP DOODLE BRAIN + NEURAL TREE PATHS (1000 x 1600 viewBox)
// ============================================================================
const DESKTOP_BRAIN_LOBE_PATHS = [
  // Left cerebral hemisphere outer doodle contour
  'M 500 76 C 454 64, 404 78, 376 108 C 338 120, 318 156, 330 194 C 318 232, 344 270, 386 274 C 406 296, 444 300, 474 282 C 486 288, 494 284, 500 274',
  // Right cerebral hemisphere outer doodle contour (subtle organic asymmetry)
  'M 500 76 C 546 66, 598 80, 624 110 C 662 122, 682 158, 670 196 C 682 234, 656 272, 614 274 C 594 296, 556 298, 526 282 C 514 288, 506 284, 500 274',
  // Left cerebellum puff
  'M 420 278 C 414 310, 450 326, 486 306',
  // Right cerebellum puff
  'M 580 278 C 586 310, 550 326, 514 306',
  // Brainstem funnel lines
  'M 482 280 C 488 304, 493 324, 495 344',
  'M 518 280 C 512 304, 507 324, 505 344',
];

const DESKTOP_BRAIN_GYRI_DOODLES = [
  // Central midline fissure
  'M 500 80 C 498 140, 503 210, 500 272',
  // Left cortical squiggly gyri doodles
  'M 492 108 C 454 98, 422 114, 408 142 C 398 160, 412 178, 434 176',
  'M 442 104 C 432 124, 446 144, 470 144',
  'M 382 138 C 358 148, 354 178, 376 194 C 392 204, 404 196, 408 184',
  'M 484 186 C 450 182, 424 202, 414 228 C 406 246, 422 258, 442 252',
  'M 366 218 C 358 242, 376 262, 402 258',
  'M 434 292 C 450 298, 466 296, 478 290',
  // Right cortical squiggly gyri doodles
  'M 508 108 C 546 98, 578 114, 592 142 C 602 160, 588 178, 566 176',
  'M 558 104 C 568 124, 554 144, 530 144',
  'M 618 138 C 642 148, 646 178, 624 194 C 608 204, 596 196, 592 184',
  'M 516 186 C 550 182, 576 202, 586 228 C 594 246, 578 258, 558 252',
  'M 634 218 C 642 242, 624 262, 598 258',
  'M 566 292 C 550 298, 534 296, 522 290',
];

const DESKTOP_TRUNK_PATHS = [
  'M 500 340 C 492 490, 509 660, 498 830 C 489 1010, 507 1190, 500 1375',
  'M 504 342 C 511 500, 495 670, 504 840 C 512 1020, 495 1198, 500 1375',
];

const DESKTOP_BRANCH_PATHS = [
  { main: 'M 498 525 C 454 510, 412 570, 365 555', twig: 'M 426 547 C 406 530, 392 528, 378 532', nodeX: 365, nodeY: 555 },
  { main: 'M 502 695 C 548 680, 586 740, 635 725', twig: 'M 572 714 C 590 694, 606 692, 622 698', nodeX: 635, nodeY: 725 },
  { main: 'M 498 865 C 452 878, 414 882, 368 895', twig: 'M 426 880 C 406 902, 392 914, 380 920', nodeX: 368, nodeY: 895 },
  { main: 'M 502 1035 C 546 1022, 586 1080, 632 1065', twig: 'M 572 1054 C 592 1072, 608 1082, 620 1088', nodeX: 632, nodeY: 1065 },
  { main: 'M 498 1205 C 456 1192, 416 1250, 372 1235', twig: 'M 428 1222 C 408 1204, 394 1202, 382 1206', nodeX: 372, nodeY: 1235 },
];

// ============================================================================
// MOBILE DOODLE BRAIN + SINGLE-SIDE NEURAL TREE PATHS (400 x 1600 viewBox)
// ============================================================================
const MOBILE_BRAIN_LOBE_PATHS = [
  'M 200 66 C 160 56, 118 68, 94 94 C 62 104, 46 136, 56 168 C 46 202, 68 234, 104 238 C 122 256, 154 260, 178 244 C 188 248, 195 245, 200 237',
  'M 200 66 C 240 58, 282 70, 306 96 C 338 106, 354 138, 344 170 C 354 204, 332 236, 296 238 C 278 256, 246 258, 222 244 C 212 248, 205 245, 200 237',
  'M 134 242 C 128 268, 158 282, 188 264',
  'M 266 242 C 272 268, 242 282, 212 264',
  'M 184 244 C 190 264, 194 282, 196 300',
  'M 216 244 C 210 264, 206 282, 204 300',
];

const MOBILE_BRAIN_GYRI_DOODLES = [
  'M 200 70 C 198 120, 203 180, 200 236',
  'M 193 94 C 160 86, 134 100, 122 124 C 114 140, 126 154, 144 152',
  'M 150 92 C 142 108, 154 126, 174 126',
  'M 100 120 C 80 128, 76 154, 96 168 C 110 176, 120 170, 122 160',
  'M 186 162 C 158 158, 136 176, 128 198 C 122 214, 134 224, 152 218',
  'M 86 190 C 80 210, 96 226, 118 224',
  'M 207 94 C 240 86, 266 100, 278 124 C 286 140, 274 154, 256 152',
  'M 250 92 C 258 108, 246 126, 226 126',
  'M 300 120 C 320 128, 324 154, 304 168 C 290 176, 280 170, 278 160',
  'M 214 162 C 242 158, 264 176, 272 198 C 278 214, 266 224, 248 218',
  'M 314 190 C 320 210, 304 226, 282 224',
];

const MOBILE_TRUNK_PATHS = [
  'M 200 298 C 190 368, 52 356, 44 432 C 38 660, 48 1020, 44 1375',
  'M 204 300 C 195 372, 57 360, 48 436 C 43 668, 53 1028, 44 1375',
];

const MOBILE_BRANCH_PATHS = [
  { main: 'M 44 525 C 62 520, 76 558, 94 555', twig: 'M 66 544 C 76 534, 84 532, 90 535', nodeX: 94, nodeY: 555 },
  { main: 'M 44 695 C 64 688, 76 730, 94 725', twig: 'M 68 714 C 78 702, 86 700, 90 704', nodeX: 94, nodeY: 725 },
  { main: 'M 44 865 C 62 874, 78 886, 94 895', twig: 'M 68 882 C 78 898, 86 906, 90 912', nodeX: 94, nodeY: 895 },
  { main: 'M 44 1035 C 64 1030, 76 1070, 94 1065', twig: 'M 68 1054 C 78 1042, 86 1040, 90 1044', nodeX: 94, nodeY: 1065 },
  { main: 'M 44 1205 C 62 1214, 78 1228, 94 1235', twig: 'M 68 1224 C 78 1240, 86 1248, 90 1254', nodeX: 94, nodeY: 1235 },
];

export const NeuralTreeLanding: React.FC<NeuralTreeLandingProps> = ({
  onOpenWorkbench,
}) => {
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const stickyViewportRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Direct DOM refs driven by ONE scroll progress (0..1)
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const brainIntroTextRef = useRef<HTMLDivElement | null>(null);

  // Desktop refs
  const desktopStageRef = useRef<HTMLDivElement | null>(null);
  const desktopPanRef = useRef<HTMLDivElement | null>(null);
  const desktopBrainGroupRef = useRef<SVGGElement | null>(null);
  const desktopBrainSparkRef = useRef<SVGGElement | null>(null);
  const desktopBrainLobeRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopBrainGyriRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopTrunkRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopBranchRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopTwigRefs = useRef<(SVGPathElement | null)[]>([]);
  const desktopNodeRefs = useRef<(SVGGElement | null)[]>([]);
  const desktopCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopTerminalNodeRef = useRef<SVGGElement | null>(null);
  const desktopCtaRef = useRef<HTMLDivElement | null>(null);

  // Mobile refs
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const mobilePanRef = useRef<HTMLDivElement | null>(null);
  const mobileBrainGroupRef = useRef<SVGGElement | null>(null);
  const mobileBrainSparkRef = useRef<SVGGElement | null>(null);
  const mobileBrainLobeRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileBrainGyriRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileTrunkRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileBranchRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileTwigRefs = useRef<(SVGPathElement | null)[]>([]);
  const mobileNodeRefs = useRef<(SVGGElement | null)[]>([]);
  const mobileCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileTerminalNodeRef = useRef<SVGGElement | null>(null);
  const mobileCtaRef = useRef<HTMLDivElement | null>(null);

  /**
   * Master scene updater driven by ONE normalized progress value [0 .. 1].
   * Animates only SVG stroke-dashoffset, transform, and opacity.
   */
  const applySceneProgress = useCallback((p: number) => {
    const progress = clamp01(p);

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    }

    // Brain intro hint fades smoothly as user scrolls into trunk growth
    if (brainIntroTextRef.current) {
      const introFade = 1 - rangeProgress(progress, 0.14, 0.25);
      const introLift = rangeProgress(progress, 0.14, 0.25) * -16;
      brainIntroTextRef.current.style.opacity = String(introFade);
      brainIntroTextRef.current.style.transform = `translate3d(0, ${introLift.toFixed(1)}px, 0)`;
    }

    // Stage 2: Doodle Brain expands smoothly (0.90 -> 1.08 -> 1.00) and draws cortical doodles
    const expandUp = rangeProgress(progress, 0.02, 0.16);
    const settleDown = rangeProgress(progress, 0.19, 0.28);
    const brainScale = 0.90 + expandUp * 0.18 - settleDown * 0.08;
    const lobeDraw = 0.65 + 0.35 * rangeProgress(progress, 0.00, 0.14);
    const sparkOpacity = rangeProgress(progress, 0.06, 0.20);

    // Stage 3: Trunk draws downward from doodle brainstem
    const trunkDraw = rangeProgress(progress, 0.18, 0.88);

    // Smooth camera pan so larger doodle brain, branches & bottom CTA sit comfortably in view
    const panProgress = rangeProgress(progress, 0.20, 1.0);
    const viewportH = stickyViewportRef.current?.clientHeight || window.innerHeight;

    const updateVariant = (
      stageEl: HTMLDivElement | null,
      panEl: HTMLDivElement | null,
      brainGroup: SVGGElement | null,
      brainSpark: SVGGElement | null,
      brainCx: number,
      brainCy: number,
      lobeList: (SVGPathElement | null)[],
      gyriList: (SVGPathElement | null)[],
      trunkList: (SVGPathElement | null)[],
      branchList: (SVGPathElement | null)[],
      twigList: (SVGPathElement | null)[],
      nodeList: (SVGGElement | null)[],
      branchCoords: Array<{ nodeX: number; nodeY: number }>,
      cardList: (HTMLDivElement | null)[],
      terminalNode: SVGGElement | null,
      ctaEl: HTMLDivElement | null,
      isDesktop: boolean
    ) => {
      if (panEl && stageEl) {
        const stageH = stageEl.offsetHeight;
        if (stageH > 0) {
          const maxPan = Math.max(0, stageH - viewportH + 140);
          const panY = panProgress * maxPan;
          panEl.style.transform = `translate3d(0, ${-panY}px, 0)`;
        }
      }

      if (brainGroup) {
        brainGroup.setAttribute(
          'transform',
          `translate(${brainCx}, ${brainCy}) scale(${brainScale.toFixed(4)}) translate(${-brainCx}, ${-brainCy})`
        );
      }

      if (brainSpark) {
        brainSpark.style.opacity = String(sparkOpacity);
      }

      lobeList.forEach((path) => {
        if (!path) return;
        path.style.strokeDashoffset = String(1 - lobeDraw);
      });

      // Stagger cortical gyri doodle lines cleanly during Stage 1->2
      gyriList.forEach((path, idx) => {
        if (!path) return;
        const start = 0.01 + idx * 0.012;
        const end = start + 0.10;
        const gyriVal = 0.30 + 0.70 * rangeProgress(progress, start, end);
        path.style.strokeDashoffset = String(1 - gyriVal);
      });

      trunkList.forEach((path, idx) => {
        if (!path) return;
        const lag = idx === 0 ? trunkDraw : clamp01(trunkDraw * 1.04 - 0.04);
        path.style.strokeDashoffset = String(1 - lag);
      });

      NEURAL_BRANCHES.forEach((branch, idx) => {
        const branchDraw = rangeProgress(progress, branch.drawStart, branch.drawEnd);
        const twigDraw = rangeProgress(
          progress,
          branch.drawStart + (branch.drawEnd - branch.drawStart) * 0.45,
          branch.drawEnd
        );

        const branchPath = branchList[idx];
        if (branchPath) {
          branchPath.style.strokeDashoffset = String(1 - branchDraw);
        }
        const twigPath = twigList[idx];
        if (twigPath) {
          twigPath.style.strokeDashoffset = String(1 - twigDraw);
        }

        const nodePop = rangeProgress(progress, branch.drawEnd - 0.015, branch.drawEnd + 0.015);
        const nodeGroup = nodeList[idx];
        const coords = branchCoords[idx];
        if (nodeGroup && coords) {
          const s = 0.25 + nodePop * 0.75;
          nodeGroup.style.opacity = String(nodePop);
          nodeGroup.setAttribute(
            'transform',
            `translate(${coords.nodeX}, ${coords.nodeY}) scale(${s.toFixed(3)}) translate(${-coords.nodeX}, ${-coords.nodeY})`
          );
        }

        // Content fades & slides in ONLY AFTER branch finishes drawing
        const cardReveal = rangeProgress(progress, branch.drawEnd, branch.drawEnd + 0.045);
        const slideY = (1 - cardReveal) * 20;
        const cardEl = cardList[idx];
        if (cardEl) {
          cardEl.style.opacity = String(cardReveal);
          cardEl.style.pointerEvents = cardReveal > 0.2 ? 'auto' : 'none';
          cardEl.style.transform = `translate3d(0, calc(-50% + ${slideY.toFixed(1)}px), 0)`;
        }
      });

      // Terminal soma & Final CTA
      const terminalPop = rangeProgress(progress, 0.87, 0.91);
      if (terminalNode) {
        const tx = isDesktop ? 500 : 44;
        const ty = 1375;
        const ts = 0.3 + terminalPop * 0.7;
        terminalNode.style.opacity = String(terminalPop);
        terminalNode.setAttribute(
          'transform',
          `translate(${tx}, ${ty}) scale(${ts.toFixed(3)}) translate(${-tx}, ${-ty})`
        );
      }

      const ctaReveal = rangeProgress(progress, 0.89, 0.96);
      const ctaY = (1 - ctaReveal) * 20;
      if (ctaEl) {
        ctaEl.style.opacity = String(ctaReveal);
        ctaEl.style.pointerEvents = ctaReveal > 0.2 ? 'auto' : 'none';
        ctaEl.style.transform = isDesktop
          ? `translate3d(-50%, ${ctaY.toFixed(1)}px, 0)`
          : `translate3d(0, ${ctaY.toFixed(1)}px, 0)`;
      }
    };

    updateVariant(
      desktopStageRef.current,
      desktopPanRef.current,
      desktopBrainGroupRef.current,
      desktopBrainSparkRef.current,
      500,
      190,
      desktopBrainLobeRefs.current,
      desktopBrainGyriRefs.current,
      desktopTrunkRefs.current,
      desktopBranchRefs.current,
      desktopTwigRefs.current,
      desktopNodeRefs.current,
      DESKTOP_BRANCH_PATHS,
      desktopCardRefs.current,
      desktopTerminalNodeRef.current,
      desktopCtaRef.current,
      true
    );

    updateVariant(
      mobileStageRef.current,
      mobilePanRef.current,
      mobileBrainGroupRef.current,
      mobileBrainSparkRef.current,
      200,
      170,
      mobileBrainLobeRefs.current,
      mobileBrainGyriRefs.current,
      mobileTrunkRefs.current,
      mobileBranchRefs.current,
      mobileTwigRefs.current,
      mobileNodeRefs.current,
      MOBILE_BRANCH_PATHS,
      mobileCardRefs.current,
      mobileTerminalNodeRef.current,
      mobileCtaRef.current,
      false
    );
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Setup Lenis inertial smooth scroll + GSAP ScrollTrigger scrub: 1
  useEffect(() => {
    if (reducedMotion) {
      applySceneProgress(1);
      return;
    }

    const lenis = new Lenis({
      duration: NEURAL_TREE_CONFIG.lenisDuration,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    applySceneProgress(0);

    const progressProxy = { value: 0 };
    const ctx = gsap.context(() => {
      gsap.to(progressProxy, {
        value: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: scrollTrackRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: NEURAL_TREE_CONFIG.scrubSeconds,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          applySceneProgress(progressProxy.value);
        },
      });
    }, scrollTrackRef);

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      ctx.revert();
      gsap.ticker.remove(rafTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, applySceneProgress]);

  const scrollToAnchor = useCallback(
    (id: string, anchorProgress: number) => {
      if (reducedMotion) {
        const el = document.getElementById(`static-${id}`);
        el?.scrollIntoView({ behavior: 'auto', block: 'center' });
        return;
      }

      const trackEl = scrollTrackRef.current;
      if (!trackEl) return;

      const trackTop = trackEl.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const targetY = trackTop + clamp01(anchorProgress) * scrollable;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 1.2 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [reducedMotion]
  );

  const anchorLinks = [
    { id: 'brain-top', label: 'Brain', progress: 0.08 },
    ...NEURAL_BRANCHES.map((b) => ({
      id: b.id,
      label: b.navLabel,
      progress: b.anchorProgress,
    })),
    { id: NEURAL_FINAL_CTA.id, label: NEURAL_FINAL_CTA.navLabel, progress: NEURAL_FINAL_CTA.anchorProgress },
  ];

  // Reduced-motion static fallback
  if (reducedMotion) {
    return (
      <section
        className="py-16 px-4 sm:px-6 font-sans border-t border-slate-200"
        style={{ backgroundColor: NEURAL_TREE_CONFIG.backgroundColor }}
      >
        <div className="max-w-4xl mx-auto space-y-10">
          <div id="static-brain-top" className="text-center space-y-4">
            <svg viewBox="300 50 400 300" className="w-72 sm:w-96 mx-auto" aria-hidden="true">
              {DESKTOP_BRAIN_LOBE_PATHS.map((d, idx) => (
                <path
                  key={`st-lobe-${idx}`}
                  d={d}
                  fill={idx < 2 ? NEURAL_TREE_CONFIG.colors.doodleFill : idx < 4 ? NEURAL_TREE_CONFIG.colors.cerebellumFill : 'none'}
                  stroke={NEURAL_TREE_CONFIG.colors.trunkPrimary}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {DESKTOP_BRAIN_GYRI_DOODLES.map((d, idx) => (
                <path
                  key={`st-gyri-${idx}`}
                  d={d}
                  fill="none"
                  stroke={idx % 2 === 0 ? NEURAL_TREE_CONFIG.colors.branchStroke : NEURAL_TREE_CONFIG.colors.twigStroke}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              ))}
            </svg>
            <h2 className="text-3xl font-bold text-slate-900">{NEURAL_BRAIN_INTRO.title}</h2>
          </div>

          <div className="space-y-6 border-l-2 border-[#6482D6]/50 pl-6">
            {NEURAL_BRANCHES.map((branch) => (
              <div
                key={branch.id}
                id={`static-${branch.id}`}
                className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5 relative"
              >
                <span className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-[#3B5DBF] ring-4 ring-sky-200" />
                <span className="text-xs font-mono font-bold text-[#3B5DBF] uppercase tracking-wider">
                  {branch.eyebrow}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{branch.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{branch.description}</p>
                <button
                  onClick={() => onOpenWorkbench(branch.targetTab)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B5DBF] hover:underline pt-1 cursor-pointer"
                >
                  <span>{branch.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div
            id={`static-${NEURAL_FINAL_CTA.id}`}
            className="p-8 rounded-3xl bg-white border border-slate-200 shadow-2xs text-center space-y-4"
          >
            <h2 className="text-3xl font-bold text-slate-900">{NEURAL_FINAL_CTA.title}</h2>
            <p className="text-base text-slate-600 max-w-xl mx-auto">{NEURAL_FINAL_CTA.description}</p>
            <button
              onClick={() => onOpenWorkbench('overview')}
              className="px-8 py-4 font-bold rounded-2xl text-sm shadow-sm text-white bg-[#3B5DBF] cursor-pointer"
            >
              {NEURAL_FINAL_CTA.buttonLabel}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={scrollTrackRef}
      aria-label="Neural tree discovery architecture"
      className="relative w-full font-sans border-t border-slate-200 doodle-grid-pattern-light"
      style={{
        height: `${NEURAL_TREE_CONFIG.scrollTrackVh}vh`,
        backgroundColor: NEURAL_TREE_CONFIG.backgroundColor,
      }}
    >
      {/* Sticky Minimal Anchor Nav for Branch Navigation (Soft Original Palette, No Gradients) */}
      <div className="sticky top-[89px] z-30 flex justify-center px-3 pt-3 pointer-events-none">
        <nav
          aria-label="Neural tree branch links"
          className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 shadow-xs overflow-x-auto max-w-full"
        >
          {anchorLinks.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToAnchor(item.id, item.progress);
              }}
              className="px-3 py-1 rounded-full text-xs font-semibold text-slate-600 hover:text-[#3B5DBF] hover:bg-[#D6EFFA] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Subtle flat progress bar along the sticky section */}
      <div className="sticky top-[89px] z-30 h-[2px] w-full pointer-events-none">
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#6482D6]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Pinned (sticky) viewport stage */}
      <div
        ref={stickyViewportRef}
        className="sticky top-[89px] h-[calc(100vh-89px)] w-full overflow-hidden"
      >
        {/* ================================================================
            DESKTOP NEURAL TREE STAGE (Large Doodle Brain -> Trunk -> Branches)
           ================================================================ */}
        <div className="hidden md:flex justify-center w-full h-full px-4">
          <div ref={desktopPanRef} className="w-full max-w-[1040px] will-change-transform">
            <div ref={desktopStageRef} className="relative w-full aspect-[10/16]">
              {/* Brain Section Caption & Scroll Hint below the large doodle brain */}
              <div
                ref={brainIntroTextRef}
                id="brain-top"
                className="absolute inset-x-0 top-[22.8%] flex flex-col items-center text-center px-4 pointer-events-none z-20"
              >
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-[#D6EFFA] text-[#2C489D] border border-[#93C5FD] mb-2.5">
                  <Brain className="w-4 h-4 text-[#3B5DBF]" />
                  <span>{NEURAL_BRAIN_INTRO.badge}</span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                  {NEURAL_BRAIN_INTRO.title}
                </h2>
                <p className="text-sm lg:text-base text-slate-600 mt-1.5 flex items-center gap-2">
                  <span>{NEURAL_BRAIN_INTRO.subtitle}</span>
                  <ArrowDown className="w-4 h-4 text-[#5B7AD1] animate-bounce" />
                </p>
              </div>

              {/* Single Desktop Neural Doodle SVG (Soft Flat Colors, No Gradients) */}
              <svg
                viewBox="0 0 1000 1600"
                className="w-full h-full overflow-visible pointer-events-none relative z-10"
                aria-hidden="true"
              >
                {/* Stage 1 & 2: Large Hand-Drawn Doodle Brain */}
                <g ref={desktopBrainGroupRef}>
                  {/* Soft Periwinkle Offset Doodle Shadow (Playful Flat Depth) */}
                  <g transform="translate(8, 10)" opacity="0.75">
                    <path
                      d={DESKTOP_BRAIN_LOBE_PATHS[0]}
                      fill={NEURAL_TREE_CONFIG.colors.doodleShadow}
                    />
                    <path
                      d={DESKTOP_BRAIN_LOBE_PATHS[1]}
                      fill={NEURAL_TREE_CONFIG.colors.doodleShadow}
                    />
                  </g>

                  {/* Soft Doodle Brain Lobes & Cerebellum */}
                  {DESKTOP_BRAIN_LOBE_PATHS.map((d, idx) => (
                    <path
                      key={`dt-lobe-${idx}`}
                      ref={(el) => {
                        desktopBrainLobeRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill={
                        idx < 2
                          ? NEURAL_TREE_CONFIG.colors.doodleFill
                          : idx < 4
                            ? NEURAL_TREE_CONFIG.colors.cerebellumFill
                            : NEURAL_TREE_CONFIG.colors.doodleFill
                      }
                      stroke={idx < 2 ? NEURAL_TREE_CONFIG.colors.trunkPrimary : '#7C96DE'}
                      strokeWidth={idx < 2 ? 3.2 : 2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.35 }}
                    />
                  ))}

                  {/* Cortical Gyri / Sulci Doodle Folds */}
                  {DESKTOP_BRAIN_GYRI_DOODLES.map((d, idx) => (
                    <path
                      key={`dt-gyri-${idx}`}
                      ref={(el) => {
                        desktopBrainGyriRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke={idx % 2 === 0 ? '#7C96DE' : NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth={idx === 0 ? 2.4 : 2.1}
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.7 }}
                    />
                  ))}

                  {/* Playful Synaptic Doodle Sparks around the Brain */}
                  <g ref={desktopBrainSparkRef} style={{ opacity: 0.2 }}>
                    <circle cx="308" cy="118" r="6" fill="none" stroke="#7CC6EE" strokeWidth="2.2" />
                    <circle cx="696" cy="128" r="5" fill="#D6EFFA" stroke="#7C96DE" strokeWidth="2" />
                    <circle cx="312" cy="248" r="4" fill="#BAE6FD" />
                    <circle cx="688" cy="244" r="7" fill="none" stroke="#A5B4FC" strokeWidth="2.2" />
                    {/* Little doodle 4-point synaptic stars */}
                    <path d="M 355 72 Q 355 82 365 82 Q 355 82 355 92 Q 355 82 345 82 Q 355 82 355 72 Z" fill="#7CC6EE" />
                    <path d="M 652 76 Q 652 84 660 84 Q 652 84 652 92 Q 652 84 644 84 Q 652 84 652 76 Z" fill="#A5B4FC" />
                    {/* Subtle signal arc doodles */}
                    <path d="M 294 176 C 288 160, 292 146, 302 138" fill="none" stroke="#A5B4FC" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
                    <path d="M 706 176 C 712 160, 708 146, 698 138" fill="none" stroke="#7CC6EE" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
                  </g>
                </g>

                {/* Stage 3: Main Brainstem / Spine Trunk (Soft Solid Colors) */}
                {DESKTOP_TRUNK_PATHS.map((d, idx) => (
                  <path
                    key={`dt-trunk-${idx}`}
                    ref={(el) => {
                      desktopTrunkRefs.current[idx] = el;
                    }}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={
                      idx === 0
                        ? NEURAL_TREE_CONFIG.colors.trunkPrimary
                        : NEURAL_TREE_CONFIG.colors.trunkSecondary
                    }
                    strokeWidth={idx === 0 ? 3.2 : 1.5}
                    strokeOpacity={idx === 0 ? 0.9 : 0.65}
                    strokeLinecap="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                  />
                ))}

                {/* Stage 4: 5 Alternating Organic Doodle Branches & Soft Pulsing Nodes */}
                {DESKTOP_BRANCH_PATHS.map((bp, idx) => (
                  <g key={`dt-branch-group-${idx}`}>
                    <path
                      ref={(el) => {
                        desktopBranchRefs.current[idx] = el;
                      }}
                      d={bp.main}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.branchStroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <path
                      ref={(el) => {
                        desktopTwigRefs.current[idx] = el;
                      }}
                      d={bp.twig}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <g
                      ref={(el) => {
                        desktopNodeRefs.current[idx] = el;
                      }}
                      style={{ opacity: 0 }}
                    >
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="13"
                        fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                        className="neural-node-halo"
                      />
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="5.5"
                        fill={NEURAL_TREE_CONFIG.colors.nodeCore}
                        stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                        strokeWidth="2.5"
                      />
                    </g>
                  </g>
                ))}

                {/* Terminal Soma at Bottom of Trunk */}
                <g ref={desktopTerminalNodeRef} style={{ opacity: 0 }}>
                  <circle
                    cx="500"
                    cy="1375"
                    r="15"
                    fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                    className="neural-node-halo"
                  />
                  <circle
                    cx="500"
                    cy="1375"
                    r="6.5"
                    fill="#ffffff"
                    stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                    strokeWidth="2.5"
                  />
                </g>
              </svg>

              {/* Real Accessible HTML Content Cards Next to Branch Nodes (Larger Typography, Soft Colors) */}
              {NEURAL_BRANCHES.map((branch, idx) => {
                const isLeft = branch.side === 'left';
                const topPct = (branch.nodeY / 1600) * 100;
                return (
                  <div
                    key={branch.id}
                    id={branch.id}
                    ref={(el) => {
                      desktopCardRefs.current[idx] = el;
                    }}
                    className={`absolute z-20 w-[34%] max-w-[345px] p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xs shadow-sm will-change-transform ${
                      isLeft ? 'right-[65%] text-right' : 'left-[65%] text-left'
                    }`}
                    style={{
                      top: `${topPct}%`,
                      opacity: 0,
                      transform: 'translate3d(0, calc(-50% + 20px), 0)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#3B5DBF] bg-[#EBF5FC] border border-[#BFDBFE] px-2.5 py-0.5 rounded-full inline-block">
                      {branch.eyebrow}
                    </span>
                    <h3 className="text-lg lg:text-xl font-bold text-slate-900 mt-2.5 leading-snug">
                      {branch.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {branch.description}
                    </p>
                    <div className={`mt-3.5 flex ${isLeft ? 'justify-end' : 'justify-start'}`}>
                      <button
                        onClick={() => onOpenWorkbench(branch.targetTab)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#D6EFFA] hover:bg-sky-200 text-[#1e3a8a] border border-sky-300 transition-colors cursor-pointer"
                      >
                        <span>{branch.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Stage 5: Final CTA Card at Bottom of Trunk */}
              <div
                id={NEURAL_FINAL_CTA.id}
                ref={desktopCtaRef}
                className="absolute z-20 left-1/2 w-[90%] max-w-xl p-8 rounded-3xl border border-slate-200 bg-white shadow-sm text-center space-y-4 will-change-transform"
                style={{
                  top: '87.5%',
                  opacity: 0,
                  transform: 'translate3d(-50%, 20px, 0)',
                  pointerEvents: 'none',
                }}
              >
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight">
                  {NEURAL_FINAL_CTA.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {NEURAL_FINAL_CTA.description}
                </p>
                <button
                  onClick={() => onOpenWorkbench('overview')}
                  className="px-8 py-4 rounded-2xl font-bold text-sm text-white bg-[#3B5DBF] hover:opacity-95 transition-opacity cursor-pointer shadow-sm"
                >
                  {NEURAL_FINAL_CTA.buttonLabel}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            MOBILE NEURAL TREE STAGE (Large Doodle Brain -> Left Trunk, Right Branches)
           ================================================================ */}
        <div className="flex md:hidden justify-center w-full h-full px-3">
          <div ref={mobilePanRef} className="w-full max-w-[430px] will-change-transform">
            <div ref={mobileStageRef} className="relative w-full aspect-[400/1600]">
              <svg
                viewBox="0 0 400 1600"
                className="w-full h-full overflow-visible pointer-events-none relative z-10"
                aria-hidden="true"
              >
                {/* Mobile Large Hand-Drawn Doodle Brain */}
                <g ref={mobileBrainGroupRef}>
                  <g transform="translate(6, 8)" opacity="0.75">
                    <path d={MOBILE_BRAIN_LOBE_PATHS[0]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                    <path d={MOBILE_BRAIN_LOBE_PATHS[1]} fill={NEURAL_TREE_CONFIG.colors.doodleShadow} />
                  </g>

                  {MOBILE_BRAIN_LOBE_PATHS.map((d, idx) => (
                    <path
                      key={`mb-lobe-${idx}`}
                      ref={(el) => {
                        mobileBrainLobeRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill={
                        idx < 2
                          ? NEURAL_TREE_CONFIG.colors.doodleFill
                          : idx < 4
                            ? NEURAL_TREE_CONFIG.colors.cerebellumFill
                            : NEURAL_TREE_CONFIG.colors.doodleFill
                      }
                      stroke={idx < 2 ? NEURAL_TREE_CONFIG.colors.trunkPrimary : '#7C96DE'}
                      strokeWidth={idx < 2 ? 3 : 2.3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.35 }}
                    />
                  ))}

                  {MOBILE_BRAIN_GYRI_DOODLES.map((d, idx) => (
                    <path
                      key={`mb-gyri-${idx}`}
                      ref={(el) => {
                        mobileBrainGyriRefs.current[idx] = el;
                      }}
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke={idx % 2 === 0 ? '#7C96DE' : NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth={idx === 0 ? 2.2 : 1.9}
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 0.7 }}
                    />
                  ))}

                  <g ref={mobileBrainSparkRef} style={{ opacity: 0.2 }}>
                    <circle cx="42" cy="96" r="5" fill="none" stroke="#7CC6EE" strokeWidth="2" />
                    <circle cx="358" cy="108" r="4.5" fill="#D6EFFA" stroke="#7C96DE" strokeWidth="1.8" />
                    <circle cx="44" cy="218" r="3.5" fill="#BAE6FD" />
                    <circle cx="354" cy="214" r="5.5" fill="none" stroke="#A5B4FC" strokeWidth="2" />
                  </g>
                </g>

                {MOBILE_TRUNK_PATHS.map((d, idx) => (
                  <path
                    key={`mb-trunk-${idx}`}
                    ref={(el) => {
                      mobileTrunkRefs.current[idx] = el;
                    }}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke={
                      idx === 0
                        ? NEURAL_TREE_CONFIG.colors.trunkPrimary
                        : NEURAL_TREE_CONFIG.colors.trunkSecondary
                    }
                    strokeWidth={idx === 0 ? 2.8 : 1.4}
                    strokeOpacity={idx === 0 ? 0.9 : 0.65}
                    strokeLinecap="round"
                    style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                  />
                ))}

                {MOBILE_BRANCH_PATHS.map((bp, idx) => (
                  <g key={`mb-branch-group-${idx}`}>
                    <path
                      ref={(el) => {
                        mobileBranchRefs.current[idx] = el;
                      }}
                      d={bp.main}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.branchStroke}
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <path
                      ref={(el) => {
                        mobileTwigRefs.current[idx] = el;
                      }}
                      d={bp.twig}
                      pathLength={1}
                      fill="none"
                      stroke={NEURAL_TREE_CONFIG.colors.twigStroke}
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
                    />
                    <g
                      ref={(el) => {
                        mobileNodeRefs.current[idx] = el;
                      }}
                      style={{ opacity: 0 }}
                    >
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="10"
                        fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                        className="neural-node-halo"
                      />
                      <circle
                        cx={bp.nodeX}
                        cy={bp.nodeY}
                        r="4.5"
                        fill={NEURAL_TREE_CONFIG.colors.nodeCore}
                        stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                        strokeWidth="2.2"
                      />
                    </g>
                  </g>
                ))}

                <g ref={mobileTerminalNodeRef} style={{ opacity: 0 }}>
                  <circle
                    cx="44"
                    cy="1375"
                    r="12"
                    fill={NEURAL_TREE_CONFIG.colors.nodeHalo}
                    className="neural-node-halo"
                  />
                  <circle
                    cx="44"
                    cy="1375"
                    r="5"
                    fill="#ffffff"
                    stroke={NEURAL_TREE_CONFIG.colors.nodeRing}
                    strokeWidth="2.2"
                  />
                </g>
              </svg>

              {/* Mobile Content Cards (Larger Typography) */}
              {NEURAL_BRANCHES.map((branch, idx) => {
                const topPct = (branch.nodeY / 1600) * 100;
                return (
                  <div
                    key={`mb-${branch.id}`}
                    ref={(el) => {
                      mobileCardRefs.current[idx] = el;
                    }}
                    className="absolute z-20 left-[26.5%] right-1 p-4 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-xs shadow-sm will-change-transform"
                    style={{
                      top: `${topPct}%`,
                      opacity: 0,
                      transform: 'translate3d(0, calc(-50% + 20px), 0)',
                      pointerEvents: 'none',
                    }}
                  >
                    <span className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#3B5DBF] block">
                      {branch.eyebrow}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug">
                      {branch.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                      {branch.description}
                    </p>
                    <button
                      onClick={() => onOpenWorkbench(branch.targetTab)}
                      className="mt-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-[#D6EFFA] text-[#1e3a8a] border border-sky-300 cursor-pointer"
                    >
                      <span>{branch.ctaLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              {/* Mobile Final CTA */}
              <div
                ref={mobileCtaRef}
                className="absolute z-20 left-2 right-2 p-5 rounded-2xl border border-slate-200 bg-white shadow-sm text-center space-y-3 will-change-transform"
                style={{
                  top: '87.5%',
                  opacity: 0,
                  transform: 'translate3d(0, 20px, 0)',
                  pointerEvents: 'none',
                }}
              >
                <h2 className="text-xl font-bold text-slate-900">{NEURAL_FINAL_CTA.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {NEURAL_FINAL_CTA.description}
                </p>
                <button
                  onClick={() => onOpenWorkbench('overview')}
                  className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#3B5DBF] cursor-pointer"
                >
                  {NEURAL_FINAL_CTA.buttonLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
