import { EnrichrPathway } from '../types';

export interface EnrichrQueryResult {
  status: 'live' | 'consent_required' | 'error';
  pathways: EnrichrPathway[];
  errorMessage?: string;
}

/**
 * Live Enrichr pathway enrichment.
 * - Requires explicit user consent before transmitting derived gene symbols to maayanlab.cloud/Enrichr.
 * - Never returns fabricated p-values or stale cached statistics if consent is declined or the API fails.
 */
export async function runEnrichrPathwayAnalysis(
  topGenes: string[],
  database: 'GO Biological Process 2023' | 'KEGG 2021 Human' | 'Reactome 2022',
  options?: { hasConsent?: boolean }
): Promise<EnrichrPathway[]> {
  const result = await queryEnrichrWithStatus(topGenes, database, options?.hasConsent ?? false);
  if (result.status === 'live') {
    return result.pathways;
  }
  if (result.status === 'error') {
    throw new Error(result.errorMessage || 'Enrichr API request failed.');
  }
  return [];
}

export async function queryEnrichrWithStatus(
  topGenes: string[],
  database: 'GO Biological Process 2023' | 'KEGG 2021 Human' | 'Reactome 2022',
  hasConsent: boolean
): Promise<EnrichrQueryResult> {
  if (topGenes.length === 0) {
    return { status: 'error', pathways: [], errorMessage: 'No gene symbols provided for enrichment.' };
  }

  if (!hasConsent) {
    return {
      status: 'consent_required',
      pathways: [],
      errorMessage: 'External Enrichr transmission requires explicit user consent.',
    };
  }

  try {
    const formData = new FormData();
    formData.append('list', topGenes.join('\n'));
    formData.append('description', 'NeuroLens Derived Gene Symbol List (RUO)');

    const addListRes = await fetch('https://maayanlab.cloud/Enrichr/addList', {
      method: 'POST',
      body: formData,
    });

    if (!addListRes.ok) {
      throw new Error(`Enrichr addList failed with HTTP ${addListRes.status}`);
    }

    const addListData = await addListRes.json();
    const userListId = addListData.userListId;

    const enrichLibMap: Record<string, string> = {
      'GO Biological Process 2023': 'GO_Biological_Process_2023',
      'KEGG 2021 Human': 'KEGG_2021_Human',
      'Reactome 2022': 'Reactome_2022',
    };

    const libName = enrichLibMap[database] || 'KEGG_2021_Human';
    const enrichRes = await fetch(
      `https://maayanlab.cloud/Enrichr/enrich?userListId=${userListId}&backgroundType=${libName}`
    );

    if (!enrichRes.ok) {
      throw new Error(`Enrichr enrich query failed with HTTP ${enrichRes.status}`);
    }

    const enrichData = await enrichRes.json();
    const rawResults: any[] = enrichData[libName] || [];

    const parsedPathways: EnrichrPathway[] = rawResults.slice(0, 10).map((row: any, idx: number) => ({
      rank: idx + 1,
      pathwayName: String(row[1]),
      database,
      pValue: Number(row[2]),
      adjustedPValue: Number(row[6]),
      combinedScore: Number(Number(row[4]).toFixed(2)),
      overlappingGenes: (row[5] as string[]) || [],
      totalPathwayGenes: Number(row[3]) || 0,
      isLiveEnrichr: true,
    }));

    return { status: 'live', pathways: parsedPathways };
  } catch (err: any) {
    return {
      status: 'error',
      pathways: [],
      errorMessage:
        err?.message ||
        'Unable to reach Enrichr (maayanlab.cloud). No fallback p-values are fabricated.',
    };
  }
}
