import { ClassificationMetrics, GeneExpressionSample, XGBoostParams, ModelBenchmarkItem } from '../types';

export interface GBDTNode {
  isLeaf: boolean;
  value: number;         // expected logit / leaf weight
  cover: number;         // sum of hessians
  splitFeatureIdx?: number;
  splitFeature?: string;
  threshold?: number;
  left?: GBDTNode;
  right?: GBDTNode;
}

export interface TrainedGBDTModel {
  baseLogit: number;
  learningRate: number;
  trees: GBDTNode[];
  genes: string[];
  trainStats: Record<string, { mean: number; std: number }>;
  trainSampleIds: Set<string>;
  testSampleIds: Set<string>;
}

function sigmoid(x: number): number {
  if (x > 20) return 1 - 1e-9;
  if (x < -20) return 1e-9;
  return 1 / (1 + Math.exp(-x));
}

function buildTree(
  X: number[][],
  indices: number[],
  grads: number[],
  hess: number[],
  genes: string[],
  depth: number,
  maxDepth: number,
  lambda = 1.0,
  minChildWeight = 1.0
): GBDTNode {
  let sumG = 0;
  let sumH = 0;
  for (const idx of indices) {
    sumG += grads[idx];
    sumH += hess[idx];
  }

  const leafValue = -sumG / (sumH + lambda);

  if (depth >= maxDepth || indices.length < 4 || sumH < minChildWeight * 2) {
    return { isLeaf: true, value: leafValue, cover: sumH };
  }

  let bestGain = 0;
  let bestFeatureIdx = -1;
  let bestThreshold = 0;
  let bestLeft: number[] = [];
  let bestRight: number[] = [];

  const parentScore = (sumG * sumG) / (sumH + lambda);
  const numFeatures = genes.length;

  for (let f = 0; f < numFeatures; f++) {
    // Sort indices by feature value
    const sorted = [...indices].sort((a, b) => X[a][f] - X[b][f]);
    let leftG = 0;
    let leftH = 0;

    // Evaluate quantile/candidate split points (up to 16 thresholds per feature for speed)
    const step = Math.max(1, Math.floor(sorted.length / 16));
    for (let i = 0; i < sorted.length - 1; i++) {
      const idx = sorted[i];
      leftG += grads[idx];
      leftH += hess[idx];

      if (i % step !== 0 && i !== sorted.length - 2) continue;
      const nextIdx = sorted[i + 1];
      if (Math.abs(X[idx][f] - X[nextIdx][f]) < 1e-9) continue;

      const rightG = sumG - leftG;
      const rightH = sumH - leftH;
      if (leftH < minChildWeight || rightH < minChildWeight) continue;

      const gain =
        0.5 *
        ((leftG * leftG) / (leftH + lambda) +
          (rightG * rightG) / (rightH + lambda) -
          parentScore);

      if (gain > bestGain) {
        bestGain = gain;
        bestFeatureIdx = f;
        bestThreshold = (X[idx][f] + X[nextIdx][f]) / 2;
      }
    }
  }

  if (bestFeatureIdx === -1 || bestGain <= 1e-5) {
    return { isLeaf: true, value: leafValue, cover: sumH };
  }

  for (const idx of indices) {
    if (X[idx][bestFeatureIdx] <= bestThreshold) bestLeft.push(idx);
    else bestRight.push(idx);
  }

  if (bestLeft.length === 0 || bestRight.length === 0) {
    return { isLeaf: true, value: leafValue, cover: sumH };
  }

  return {
    isLeaf: false,
    value: leafValue,
    cover: sumH,
    splitFeatureIdx: bestFeatureIdx,
    splitFeature: genes[bestFeatureIdx],
    threshold: bestThreshold,
    left: buildTree(X, bestLeft, grads, hess, genes, depth + 1, maxDepth, lambda, minChildWeight),
    right: buildTree(X, bestRight, grads, hess, genes, depth + 1, maxDepth, lambda, minChildWeight),
  };
}

export function predictTreeRaw(node: GBDTNode, row: number[]): number {
  if (node.isLeaf || node.splitFeatureIdx === undefined || node.threshold === undefined) {
    return node.value;
  }
  if (row[node.splitFeatureIdx] <= node.threshold) {
    return node.left ? predictTreeRaw(node.left, row) : node.value;
  }
  return node.right ? predictTreeRaw(node.right, row) : node.value;
}

function deterministicShuffle<T>(arr: T[], seed = 2026): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeMetricsFromProbs(
  testSamples: GeneExpressionSample[],
  probs: number[]
) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  const predictions: ClassificationMetrics['predictions'] = [];

  for (let i = 0; i < testSamples.length; i++) {
    const sample = testSamples[i];
    const isAD = sample.diagnosis === "Alzheimer's Disease";
    const prob = probs[i];
    const predictedLabel = prob >= 0.5 ? "Alzheimer's Disease" : 'Healthy Control';

    if (isAD && predictedLabel === "Alzheimer's Disease") tp++;
    if (!isAD && predictedLabel === "Alzheimer's Disease") fp++;
    if (isAD && predictedLabel === 'Healthy Control') fn++;
    if (!isAD && predictedLabel === 'Healthy Control') tn++;

    predictions.push({
      sampleId: sample.sampleId,
      actualLabel: sample.diagnosis,
      predictedLabel,
      adProbability: Number(prob.toFixed(3)),
    });
  }

  const total = testSamples.length || 1;
  const accuracy = Number(((tp + tn) / total).toFixed(3));
  const precision = Number((tp / (tp + fp || 1)).toFixed(3));
  const recall = Number((tp / (tp + fn || 1)).toFixed(3));
  const f1Score = Number(((2 * precision * recall) / (precision + recall || 1)).toFixed(3));

  const thresholds = [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
  const rocCurveData = thresholds
    .map((t) => {
      let t_tp = 0, t_fp = 0, totalP = 0, totalN = 0;
      predictions.forEach((p) => {
        const isActualAD = p.actualLabel === "Alzheimer's Disease";
        if (isActualAD) totalP++;
        else totalN++;
        if (p.adProbability >= t) {
          if (isActualAD) t_tp++;
          else t_fp++;
        }
      });
      return {
        fpr: Number((t_fp / (totalN || 1)).toFixed(3)),
        tpr: Number((t_tp / (totalP || 1)).toFixed(3)),
        threshold: t,
      };
    })
    .sort((a, b) => a.fpr - b.fpr);

  let rocAuc = 0;
  for (let i = 1; i < rocCurveData.length; i++) {
    const width = rocCurveData[i].fpr - rocCurveData[i - 1].fpr;
    const avgHeight = (rocCurveData[i].tpr + rocCurveData[i - 1].tpr) / 2;
    rocAuc += width * avgHeight;
  }

  return {
    accuracy,
    precision,
    recall,
    f1Score,
    rocAuc: Number(rocAuc.toFixed(3)),
    confusionMatrix: { truePositive: tp, falsePositive: fp, falseNegative: fn, trueNegative: tn },
    rocCurveData,
    predictions,
  };
}

function trainLogisticRegressionBaseline(
  XTrain: number[][],
  yTrain: number[],
  XTest: number[][],
  epochs = 80,
  lr = 0.08,
  l2 = 0.05
): number[] {
  const n = XTrain.length;
  const d = XTrain[0]?.length || 0;
  const w = new Array(d).fill(0);
  let b = 0;

  for (let ep = 0; ep < epochs; ep++) {
    const gradW = new Array(d).fill(0);
    let gradB = 0;
    for (let i = 0; i < n; i++) {
      let z = b;
      for (let j = 0; j < d; j++) z += w[j] * XTrain[i][j];
      const err = sigmoid(z) - yTrain[i];
      gradB += err;
      for (let j = 0; j < d; j++) gradW[j] += err * XTrain[i][j];
    }
    b -= lr * (gradB / n);
    for (let j = 0; j < d; j++) {
      w[j] -= lr * (gradW[j] / n + l2 * w[j]);
    }
  }

  return XTest.map((row) => {
    let z = b;
    for (let j = 0; j < d; j++) z += w[j] * row[j];
    return sigmoid(z);
  });
}

export function trainGBDTWithDetails(
  samples: GeneExpressionSample[],
  genes: string[],
  params: XGBoostParams = { numTrees: 25, maxDepth: 3, learningRate: 0.1, trainRatio: 0.8 }
): { metrics: ClassificationMetrics; trainedModel: TrainedGBDTModel } {
  if (samples.length < 6 || genes.length === 0) {
    throw new Error('At least 6 samples and 1 gene feature are required for train/test splitting.');
  }

  // 1. Stratified train / test split (unseen test set)
  const adSamples = deterministicShuffle(
    samples.filter((s) => s.diagnosis === "Alzheimer's Disease"),
    101
  );
  const ctrlSamples = deterministicShuffle(
    samples.filter((s) => s.diagnosis === 'Healthy Control'),
    202
  );

  const ratio = Math.max(0.5, Math.min(0.9, params.trainRatio));
  const adTrainN = Math.max(1, Math.min(adSamples.length - 1, Math.round(adSamples.length * ratio)));
  const ctrlTrainN = Math.max(1, Math.min(ctrlSamples.length - 1, Math.round(ctrlSamples.length * ratio)));

  const trainSamples = [...adSamples.slice(0, adTrainN), ...ctrlSamples.slice(0, ctrlTrainN)];
  const testSamples = [...adSamples.slice(adTrainN), ...ctrlSamples.slice(ctrlTrainN)];

  // 2. Fit Z-score scaling ONLY on training data (zero data leakage)
  const trainStats: Record<string, { mean: number; std: number }> = {};
  genes.forEach((gene) => {
    const vals = trainSamples.map((s) => s.expressions[gene]).filter((v) => Number.isFinite(v));
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    const variance = vals.length
      ? vals.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / vals.length
      : 1;
    trainStats[gene] = { mean, std: Math.sqrt(variance) || 1.0 };
  });

  const transformRow = (sample: GeneExpressionSample) =>
    genes.map((g) => {
      const raw = sample.expressions[g];
      const val = Number.isFinite(raw) ? raw : trainStats[g].mean;
      return (val - trainStats[g].mean) / trainStats[g].std;
    });

  const XTrain = trainSamples.map(transformRow);
  const yTrain = trainSamples.map((s) => (s.diagnosis === "Alzheimer's Disease" ? 1 : 0));
  const XTest = testSamples.map(transformRow);

  // 3. Train genuine Gradient-Boosted Decision Trees on XTrain
  const posRate = yTrain.reduce<number>((a, b) => a + b, 0) / yTrain.length;
  const clampedPos = Math.max(0.05, Math.min(0.95, posRate));
  const baseLogit = Math.log(clampedPos / (1 - clampedPos));
  const rawPreds = new Array(trainSamples.length).fill(baseLogit);
  const trees: GBDTNode[] = [];
  const allTrainIndices = trainSamples.map((_, i) => i);

  const numTrees = Math.max(1, Math.min(100, Math.round(params.numTrees)));
  const maxDepth = Math.max(1, Math.min(6, Math.round(params.maxDepth)));
  const lr = Math.max(0.01, Math.min(0.5, params.learningRate));

  for (let t = 0; t < numTrees; t++) {
    const grads = new Array(trainSamples.length);
    const hess = new Array(trainSamples.length);
    for (let i = 0; i < trainSamples.length; i++) {
      const p = sigmoid(rawPreds[i]);
      grads[i] = p - yTrain[i];
      hess[i] = Math.max(1e-6, p * (1 - p));
    }

    const tree = buildTree(XTrain, allTrainIndices, grads, hess, genes, 0, maxDepth);
    trees.push(tree);

    for (let i = 0; i < trainSamples.length; i++) {
      rawPreds[i] += lr * predictTreeRaw(tree, XTrain[i]);
    }
  }

  // 4. Evaluate strictly on unseen testSamples
  const gbdtTestProbs = XTest.map((row) => {
    let margin = baseLogit;
    for (const tree of trees) margin += lr * predictTreeRaw(tree, row);
    return sigmoid(margin);
  });

  const gbdtEval = computeMetricsFromProbs(testSamples, gbdtTestProbs);

  // 5. Train & evaluate a real L2-Regularized Logistic Regression baseline on the SAME split
  const lrTestProbs = trainLogisticRegressionBaseline(XTrain, yTrain, XTest);
  const lrEval = computeMetricsFromProbs(testSamples, lrTestProbs);

  const benchmarks: ModelBenchmarkItem[] = [
    {
      modelName: `Gradient Boosted Trees (${numTrees} trees, depth ${maxDepth})`,
      accuracy: gbdtEval.accuracy,
      precision: gbdtEval.precision,
      recall: gbdtEval.recall,
      f1Score: gbdtEval.f1Score,
      rocAuc: gbdtEval.rocAuc,
      description: `Trained on ${trainSamples.length} samples and evaluated on ${testSamples.length} unseen test samples.`,
      isPrimary: true,
    },
    {
      modelName: 'L2-Regularized Logistic Regression (Baseline)',
      accuracy: lrEval.accuracy,
      precision: lrEval.precision,
      recall: lrEval.recall,
      f1Score: lrEval.f1Score,
      rocAuc: lrEval.rocAuc,
      description: `Linear baseline trained and evaluated on the identical ${trainSamples.length}/${testSamples.length} train/test split.`,
    },
  ];

  return {
    metrics: {
      ...gbdtEval,
      benchmarks,
      trainCount: trainSamples.length,
      testCount: testSamples.length,
      modelType: 'Client-Side Gradient Boosted Decision Trees (GBDT)',
      explanationMethod: 'Exact Tree-Path Feature Attribution',
      paramsUsed: { numTrees, maxDepth, learningRate: lr, trainRatio: ratio },
    },
    trainedModel: {
      baseLogit,
      learningRate: lr,
      trees,
      genes,
      trainStats,
      trainSampleIds: new Set(trainSamples.map((s) => s.sampleId)),
      testSampleIds: new Set(testSamples.map((s) => s.sampleId)),
    },
  };
}

// Backward-compatible wrapper
export function trainXGBoostModel(
  samples: GeneExpressionSample[],
  genes: string[],
  params: XGBoostParams = { numTrees: 25, maxDepth: 3, learningRate: 0.1, trainRatio: 0.8 }
): ClassificationMetrics {
  return trainGBDTWithDetails(samples, genes, params).metrics;
}
