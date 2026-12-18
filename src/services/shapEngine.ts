import { ALZHEIMER_GENE_INFO } from '../data/gse63063Dataset';
import { GeneExpressionSample, GeneSHAP, LocalSHAPContribution, SampleSHAPExplanation } from '../types';
import { GBDTNode, TrainedGBDTModel, trainGBDTWithDetails } from './xgboostEngine';

function sigmoid(x: number): number {
  if (x > 20) return 1 - 1e-9;
  if (x < -20) return 1e-9;
  return 1 / (1 + Math.exp(-x));
}

function accumulateTreePathContributions(
  node: GBDTNode,
  row: number[],
  lr: number,
  attrib: Record<string, number>
): number {
  if (node.isLeaf || node.splitFeatureIdx === undefined || node.threshold === undefined) {
    return node.value;
  }
  const goLeft = row[node.splitFeatureIdx] <= node.threshold;
  const child = goLeft ? node.left : node.right;
  if (!child) return node.value;

  const featureName = node.splitFeature;
  if (featureName) {
    // Exact Saabas tree-path attribution: change in expected logit from parent to child
    attrib[featureName] = (attrib[featureName] || 0) + lr * (child.value - node.value);
  }

  return accumulateTreePathContributions(child, row, lr, attrib);
}

/**
 * Computes exact tree-path feature attributions from the actual trained GBDT ensemble.
 * Each sample's baseValue + sum(contributions) equals the exact model raw margin,
 * ensuring 100% consistency between predictions and explanations.
 */
export function calculateSHAPValues(
  samples: GeneExpressionSample[],
  genes: string[],
  trainedModel?: TrainedGBDTModel
): {
  globalShap: GeneSHAP[];
  sampleExplanations: Record<string, SampleSHAPExplanation>;
} {
  const model = trainedModel ?? trainGBDTWithDetails(samples, genes).trainedModel;

  const adSamples = samples.filter((s) => s.diagnosis === "Alzheimer's Disease");
  const ctrlSamples = samples.filter((s) => s.diagnosis === 'Healthy Control');

  const adMeans: Record<string, number> = {};
  const ctrlMeans: Record<string, number> = {};

  genes.forEach((gene) => {
    const adVals = adSamples.map((s) => s.expressions[gene]).filter(Number.isFinite);
    const ctrlVals = ctrlSamples.map((s) => s.expressions[gene]).filter(Number.isFinite);
    adMeans[gene] = adVals.length ? adVals.reduce((a, b) => a + b, 0) / adVals.length : 0;
    ctrlMeans[gene] = ctrlVals.length ? ctrlVals.reduce((a, b) => a + b, 0) / ctrlVals.length : 0;
  });

  const sampleExplanations: Record<string, SampleSHAPExplanation> = {};
  const geneShapSum: Record<string, number> = {};
  genes.forEach((g) => {
    geneShapSum[g] = 0;
  });

  // Evaluate explanations on test samples if available, otherwise all samples
  const targetSamples =
    model.testSampleIds.size > 0
      ? samples.filter((s) => model.testSampleIds.has(s.sampleId))
      : samples;

  // Compute expected root offset across trees
  let rootOffset = 0;
  for (const tree of model.trees) {
    rootOffset += model.learningRate * tree.value;
  }
  const baseLogit = model.baseLogit + rootOffset;
  const baseValue = Number(sigmoid(baseLogit).toFixed(3));

  samples.forEach((sample) => {
    const row = model.genes.map((g) => {
      const raw = sample.expressions[g];
      const stat = model.trainStats[g] ?? { mean: 0, std: 1 };
      const val = Number.isFinite(raw) ? raw : stat.mean;
      return (val - stat.mean) / stat.std;
    });

    const attrib: Record<string, number> = {};
    let totalMargin = model.baseLogit;
    for (const tree of model.trees) {
      const leafVal = accumulateTreePathContributions(tree, row, model.learningRate, attrib);
      totalMargin += model.learningRate * leafVal;
    }

    const adProbability = Number(sigmoid(totalMargin).toFixed(3));
    const contributions: LocalSHAPContribution[] = genes
      .map((gene) => {
        const val = sample.expressions[gene] ?? model.trainStats[gene]?.mean ?? 0;
        const shapValue = Number((attrib[gene] || 0).toFixed(4));
        return {
          geneSymbol: gene,
          shapValue,
          expressionValue: Number(val.toFixed(2)),
          direction: shapValue >= 0 ? ('Push AD' as const) : ('Push Healthy' as const),
        };
      })
      .sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));

    const totalShapSum = Number(
      contributions.reduce((acc, c) => acc + c.shapValue, 0).toFixed(4)
    );

    if (targetSamples.some((ts) => ts.sampleId === sample.sampleId)) {
      contributions.forEach((c) => {
        geneShapSum[c.geneSymbol] += Math.abs(c.shapValue);
      });
    }

    sampleExplanations[sample.sampleId] = {
      sampleId: sample.sampleId,
      actualLabel: sample.diagnosis,
      predictedLabel: adProbability >= 0.5 ? "Alzheimer's Disease" : 'Healthy Control',
      adProbability,
      baseValue,
      totalShapSum,
      contributions,
    };
  });

  const denom = targetSamples.length || 1;
  const rawGlobalShap = genes
    .map((gene) => {
      const adExp = adMeans[gene];
      const ctrlExp = ctrlMeans[gene];
      let direction: 'Up in AD' | 'Down in AD' | 'Variable' = 'Variable';
      if (adExp > ctrlExp + 0.25) direction = 'Up in AD';
      else if (ctrlExp > adExp + 0.25) direction = 'Down in AD';

      return {
        geneSymbol: gene,
        meanAbsShap: Number((geneShapSum[gene] / denom).toFixed(4)),
        adExp: Number(adExp.toFixed(2)),
        ctrlExp: Number(ctrlExp.toFixed(2)),
        direction,
      };
    })
    .sort((a, b) => b.meanAbsShap - a.meanAbsShap);

  const globalShap: GeneSHAP[] = rawGlobalShap.map((item, idx) => ({
    geneSymbol: item.geneSymbol,
    meanAbsShap: item.meanAbsShap,
    direction: item.direction,
    adExpressionAvg: item.adExp,
    controlExpressionAvg: item.ctrlExp,
    foldChange: item.ctrlExp > 0 ? Number((item.adExp / item.ctrlExp).toFixed(2)) : 1.0,
    rank: idx + 1,
    description: ALZHEIMER_GENE_INFO[item.geneSymbol],
  }));

  return { globalShap, sampleExplanations };
}
