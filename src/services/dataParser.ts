import Papa from 'papaparse';
import { DatasetMeta, GeneExpressionSample } from '../types';

export interface CSVParseResult {
  success: boolean;
  datasetMeta?: DatasetMeta;
  samples?: GeneExpressionSample[];
  genes?: string[];
  columns?: string[];
  samplePreview?: any[];
  error?: string;
}

const AD_LABEL_SET = new Set([
  'ad',
  'alzheimer',
  'alzheimers',
  "alzheimer's",
  "alzheimer's disease",
  'alzheimers disease',
  'case',
  '1',
  'positive',
]);

const CTRL_LABEL_SET = new Set([
  'control',
  'ctrl',
  'healthy',
  'healthy control',
  'normal',
  'cn',
  '0',
  'negative',
]);

export function parseCustomGeneExpressionCSV(
  fileContent: string,
  fileName: string,
  config?: {
    sampleIdCol?: string;
    labelCol?: string;
    adLabelValue?: string;
    ctrlLabelValue?: string;
  }
): CSVParseResult {
  try {
    const parseRes = Papa.parse(fileContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    if (parseRes.errors && parseRes.errors.length > 0 && parseRes.data.length === 0) {
      return {
        success: false,
        error: `Could not parse CSV/TSV structure: ${parseRes.errors[0].message}`,
      };
    }

    const rows = parseRes.data as any[];
    if (rows.length < 6) {
      return {
        success: false,
        error: 'Dataset must contain at least 6 samples for stratified train/test splitting.',
      };
    }

    const columns = Object.keys(rows[0] || {});
    const sampleIdCol =
      config?.sampleIdCol ||
      columns.find((c) => /sample|gsm|patient|id|subject/i.test(c)) ||
      columns[0];

    const labelCol =
      config?.labelCol ||
      columns.find((c) => /diagnosis|status|label|group|condition|class|category/i.test(c));

    if (!labelCol) {
      return {
        success: false,
        columns,
        samplePreview: rows.slice(0, 5),
        error:
          'Could not automatically identify a diagnosis/label column. Please map the sample ID and diagnosis columns explicitly.',
      };
    }

    // Validate gene columns (must be valid identifiers and predominantly numeric)
    const candidateCols = columns.filter((c) => c !== sampleIdCol && c !== labelCol);
    const validGenes: string[] = [];
    const seenGenes = new Set<string>();
    const geneColMeans: Record<string, number> = {};
    let totalImputedCells = 0;

    for (const col of candidateCols) {
      const clean = col.trim();
      if (!clean || seenGenes.has(clean.toUpperCase())) continue;
      if (!/^[A-Za-z0-9_.\-]+$/.test(clean)) continue;

      const numericVals: number[] = [];
      for (const r of rows) {
        const v = Number(r[col]);
        if (r[col] !== null && r[col] !== '' && Number.isFinite(v)) {
          numericVals.push(v);
        }
      }

      // Reject columns with >50% missing or non-numeric values
      if (numericVals.length < rows.length * 0.5) continue;

      const colMean = numericVals.reduce((a, b) => a + b, 0) / numericVals.length;
      geneColMeans[clean] = colMean;
      validGenes.push(clean);
      seenGenes.add(clean.toUpperCase());
    }

    if (validGenes.length === 0) {
      return {
        success: false,
        columns,
        error:
          'No valid numeric gene expression columns found (columns with >50% missing or non-numeric values are rejected).',
      };
    }

    // Strict diagnosis label validation (do NOT auto-classify unknown labels as Healthy Control)
    let adCount = 0;
    let ctrlCount = 0;
    const unrecognizedLabels = new Set<string>();
    const samples: GeneExpressionSample[] = [];

    let minExpr = Infinity;
    let maxExpr = -Infinity;

    for (let idx = 0; idx < rows.length; idx++) {
      const row = rows[idx];
      const rawSampleId = String(row[sampleIdCol] || `Sample_${idx + 1}`).trim();
      const rawLabel = String(row[labelCol] ?? '').trim();
      const lower = rawLabel.toLowerCase();

      let diagnosis: "Alzheimer's Disease" | 'Healthy Control' | null = null;

      if (config?.adLabelValue && lower === config.adLabelValue.trim().toLowerCase()) {
        diagnosis = "Alzheimer's Disease";
      } else if (config?.ctrlLabelValue && lower === config.ctrlLabelValue.trim().toLowerCase()) {
        diagnosis = 'Healthy Control';
      } else if (!config?.adLabelValue && !config?.ctrlLabelValue) {
        if (AD_LABEL_SET.has(lower)) diagnosis = "Alzheimer's Disease";
        else if (CTRL_LABEL_SET.has(lower)) diagnosis = 'Healthy Control';
      }

      if (!diagnosis) {
        unrecognizedLabels.add(rawLabel || '(empty)');
        continue;
      }

      if (diagnosis === "Alzheimer's Disease") adCount++;
      else ctrlCount++;

      const expressions: Record<string, number> = {};
      for (const gene of validGenes) {
        const rawVal = row[gene];
        const num = Number(rawVal);
        if (rawVal !== null && rawVal !== '' && Number.isFinite(num)) {
          expressions[gene] = num;
          if (num < minExpr) minExpr = num;
          if (num > maxExpr) maxExpr = num;
        } else {
          // Documented column-mean imputation (never arbitrary constant 7.0)
          expressions[gene] = Number(geneColMeans[gene].toFixed(4));
          totalImputedCells++;
        }
      }

      samples.push({
        sampleId: rawSampleId,
        diagnosis,
        tissueType: 'User Uploaded Bio-sample',
        expressions,
      });
    }

    if (unrecognizedLabels.size > 0) {
      return {
        success: false,
        columns,
        samplePreview: rows.slice(0, 5),
        error: `Ambiguous or unsupported diagnosis labels detected: [${Array.from(unrecognizedLabels)
          .slice(0, 6)
          .join(', ')}]. Map explicit AD vs Control label values in Column Mapping.`,
      };
    }

    if (adCount < 2 || ctrlCount < 2) {
      return {
        success: false,
        error: `Both classes require at least 2 samples for train/test splitting (found AD=${adCount}, Control=${ctrlCount}).`,
      };
    }

    const scaleWarning =
      maxExpr > 100
        ? `Expression range [${minExpr.toFixed(1)}, ${maxExpr.toFixed(1)}] suggests unlogged counts/intensities; consider log2 normalization before interpreting fold changes.`
        : undefined;

    const datasetMeta: DatasetMeta = {
      id: `CUSTOM_${Date.now()}`,
      name: fileName.replace(/\.[^/.]+$/, ''),
      repository: 'User Uploaded Dataset (Local Browser Memory)',
      accessionId: 'USER_CSV',
      organism: 'User Specified',
      tissueType: 'User Defined Sample Set',
      sampleCount: samples.length,
      adCount,
      controlCount: ctrlCount,
      geneCount: validGenes.length,
      sourceUrl: 'Local User File',
      citation: 'User-provided experimental gene expression matrix.',
      description: `Validated local matrix: ${samples.length} samples (${adCount} AD, ${ctrlCount} Control) across ${validGenes.length} gene columns.`,
      isSyntheticDemo: false,
      dataOrigin: 'Local CSV/TSV file parsed in browser memory (never uploaded to NeuroLens servers).',
      preprocessingNote:
        totalImputedCells > 0
          ? `${totalImputedCells} missing values imputed using column-wise feature mean.`
          : 'No missing expression values detected.',
      scaleWarning,
    };

    return {
      success: true,
      datasetMeta,
      samples,
      genes: validGenes,
      columns,
      samplePreview: rows.slice(0, 5),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || 'Unexpected error while parsing CSV file.',
    };
  }
}
