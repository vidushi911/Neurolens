/**
 * brainRegions.ts
 *
 * Anatomical brain region definitions mapped to the Allen Human Reference Atlas
 * (HuBMAP / HRA v1.2, Allen_M_Brain.glb) with verified scientific references.
 */

import type { AtlasReference } from '../types/brainAtlas'

export type RegionCategory = 'limbic' | 'cortical' | 'subcortical'

export interface BrainRegion {
  id: string
  name: string
  shortName: string
  latinName?: string
  /** Primary Allen_M_Brain.glb mesh name used to match the 3D structure's unique HEX colour */
  primaryMeshName: string
  category: RegionCategory
  showInNav: boolean
  alzheimerPriority: 'primary' | 'secondary' | 'tertiary'
  function: string
  alzheimerRelevance: string
  evidenceStatus: string
  structuralChanges?: string
  relatedProteins: string[]
  references: AtlasReference[]
  cameraOffset: [number, number, number]
}

const ACCESSED = '2026-12-01'

const ALLEN_ATLAS_REF: AtlasReference = {
  database: 'Allen Human Reference Atlas (HuBMAP HRA v1.2)',
  accessionOrId: 'Allen_M_Brain.glb',
  url: 'https://humanatlas.io/',
  accessedDate: ACCESSED,
}

const BRAAK_1991_REF: AtlasReference = {
  database: 'PubMed (Braak & Braak, 1991)',
  accessionOrId: 'PMID: 1759558',
  url: 'https://pubmed.ncbi.nlm.nih.gov/1759558/',
  accessedDate: ACCESSED,
}

const NIA_AD_REF: AtlasReference = {
  database: 'National Institute on Aging (NIH)',
  accessionOrId: 'Alzheimer’s Disease Fact Sheet',
  url: 'https://www.nia.nih.gov/health/alzheimers-and-dementia/alzheimers-disease-fact-sheet',
  accessedDate: ACCESSED,
}

export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: 'hippocampus',
    name: 'Hippocampus',
    shortName: 'Hippocampus',
    latinName: 'Hippocampus (Head, Body, Tail & Fornix)',
    primaryMeshName: 'Allen_head_of_hippocampus_L',
    category: 'limbic',
    showInNav: true,
    alzheimerPriority: 'primary',
    function:
      'Essential for the formation, consolidation, and retrieval of declarative (episodic and semantic) memories as well as spatial navigation.',
    alzheimerRelevance:
      'Established finding: among the earliest and most severely affected structures in Alzheimer’s disease. Neurofibrillary tau tangles and amyloid-β pathology disrupt hippocampal circuits, producing early episodic memory impairment.',
    evidenceStatus:
      'Established neuropathological & MRI biomarker (Braak stages II–III; NIA-AA diagnostic criteria).',
    structuralChanges:
      'Progressive hippocampal volume loss (atrophy) is a well-validated structural MRI marker of neurodegeneration in mild cognitive impairment and AD.',
    relatedProteins: ['amyloid_beta', 'tau', 'apoe', 'trem2'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF, NIA_AD_REF],
    cameraOffset: [2.2, 0.2, 1.4],
  },
  {
    id: 'amygdala',
    name: 'Amygdala',
    shortName: 'Amygdala',
    latinName: 'Corpus amygdaloideum',
    primaryMeshName: 'Allen_amygdaloid_complex_L',
    category: 'limbic',
    showInNav: true,
    alzheimerPriority: 'primary',
    function:
      'Coordinates emotional processing, fear conditioning, emotional memory consolidation, and social-affective responses.',
    alzheimerRelevance:
      'Established finding: accumulates neurofibrillary tangles and amyloid-β plaques in early-to-moderate AD, contributing to neuropsychiatric symptoms such as anxiety, apathy, and mood changes.',
    evidenceStatus:
      'Established neuropathological involvement in AD; relationship between specific amygdaloid subnuclei and clinical neuropsychiatric symptoms remains under active study.',
    structuralChanges:
      'Measurable volumetric atrophy on structural MRI in mild-to-moderate AD, particularly affecting basolateral nuclei.',
    relatedProteins: ['amyloid_beta', 'tau'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [2.0, -0.1, 1.8],
  },
  {
    id: 'entorhinal_cortex',
    name: 'Parahippocampal & Entorhinal',
    shortName: 'Parahippocampal',
    latinName: 'Gyrus parahippocampalis',
    primaryMeshName: 'Allen_anterior_parahippocampal_gyrus_L',
    category: 'limbic',
    showInNav: true,
    alzheimerPriority: 'primary',
    function:
      'Primary cortical gateway between the hippocampus and neocortex; critical for memory encoding, contextual association, and spatial mapping.',
    alzheimerRelevance:
      'Established finding: the transentorhinal/entorhinal region is typically the earliest cortical site to develop neurofibrillary tau tangles (Braak Stages I–II), disconnecting the hippocampus from neocortical input.',
    evidenceStatus:
      'Established (Braak & Braak 1991 staging). Mechanisms of trans-synaptic tau propagation from entorhinal cortex to hippocampus are an active research focus.',
    structuralChanges:
      'Early cortical thinning and loss of layer II entorhinal neurons detectable on high-resolution MRI.',
    relatedProteins: ['tau', 'amyloid_beta'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [2.1, -0.4, 1.2],
  },
  {
    id: 'cingulate_gyrus',
    name: 'Cingulate Cortex (DMN Hub)',
    shortName: 'Cingulate',
    latinName: 'Gyrus cinguli',
    primaryMeshName: 'Allen_cingulate_gyrus_caudal_posterior_part_L',
    category: 'limbic',
    showInNav: true,
    alzheimerPriority: 'primary',
    function:
      'Core hub of the Default Mode Network (DMN), integrating attention, self-referential processing, and episodic memory retrieval.',
    alzheimerRelevance:
      'Established finding: the posterior cingulate cortex shows early amyloid-β deposition on PET and glucose hypometabolism on FDG-PET in prodromal and preclinical AD.',
    evidenceStatus:
      'Established neuroimaging finding (FDG-PET hypometabolism & amyloid PET). Functional connectivity changes in DMN as a predictive clinical biomarker remain under active evaluation.',
    structuralChanges:
      'Early metabolic decline and progressive posterior cingulate cortical thinning.',
    relatedProteins: ['amyloid_beta', 'apoe', 'trem2'],
    references: [ALLEN_ATLAS_REF, NIA_AD_REF],
    cameraOffset: [2.4, 0.8, 0.4],
  },
  {
    id: 'frontal_lobe',
    name: 'Frontal Lobe',
    shortName: 'Frontal Lobe',
    latinName: 'Lobus frontalis',
    primaryMeshName: 'Allen_superior_frontal_gyrus_L',
    category: 'cortical',
    showInNav: true,
    alzheimerPriority: 'secondary',
    function:
      'Governs executive function, decision-making, working memory, voluntary motor control, speech production, and social behaviour.',
    alzheimerRelevance:
      'Established finding: typically affected in moderate-to-late AD stages (Braak V–VI), corresponding with impaired planning, judgement, and executive dysfunction.',
    evidenceStatus:
      'Established in typical amnestic AD; dysexecutive/frontal variants of AD are recognized in clinical research.',
    structuralChanges:
      'Cortical thinning across prefrontal and orbitofrontal gyri in moderate-to-advanced disease.',
    relatedProteins: ['tau', 'amyloid_beta', 'bace1'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF, NIA_AD_REF],
    cameraOffset: [1.4, 0.7, 2.8],
  },
  {
    id: 'temporal_lobe',
    name: 'Temporal Lobe',
    shortName: 'Temporal Lobe',
    latinName: 'Lobus temporalis',
    primaryMeshName: 'Allen_superior_temporal_gyrus_L',
    category: 'cortical',
    showInNav: true,
    alzheimerPriority: 'primary',
    function:
      'Processes auditory signals, language comprehension, semantic knowledge, and visual object/face recognition.',
    alzheimerRelevance:
      'Established finding: lateral and inferior temporal cortices accumulate tau pathology following medial temporal involvement, contributing to anomia and semantic memory deficits.',
    evidenceStatus:
      'Established neuropathological & clinical correlation (Braak stages III–V).',
    structuralChanges:
      'Marked gyral atrophy and sulcal widening in superior, middle, and inferior temporal gyri.',
    relatedProteins: ['tau', 'amyloid_beta', 'apoe', 'bace1'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [3.1, -0.1, 0.6],
  },
  {
    id: 'parietal_lobe',
    name: 'Parietal Lobe',
    shortName: 'Parietal Lobe',
    latinName: 'Lobus parietalis',
    primaryMeshName: 'Allen_supraparietal_lobule_L',
    category: 'cortical',
    showInNav: true,
    alzheimerPriority: 'secondary',
    function:
      'Integrates somatosensory input, visuospatial awareness, spatial navigation, and symbolic processing.',
    alzheimerRelevance:
      'Established finding: the precuneus and posterior parietal association cortex exhibit early amyloid-β accumulation; degeneration leads to visuospatial disorientation.',
    evidenceStatus:
      'Established imaging and neuropathological finding in AD.',
    structuralChanges:
      'Cortical thinning in the precuneus, angular gyrus, and supramarginal gyrus.',
    relatedProteins: ['amyloid_beta', 'app'],
    references: [ALLEN_ATLAS_REF, NIA_AD_REF],
    cameraOffset: [1.8, 1.5, -2.0],
  },
  {
    id: 'occipital_lobe',
    name: 'Occipital Lobe',
    shortName: 'Occipital Lobe',
    latinName: 'Lobus occipitalis',
    primaryMeshName: 'Allen_superior_occipital_gyrus_L',
    category: 'cortical',
    showInNav: true,
    alzheimerPriority: 'tertiary',
    function:
      'Primary and associative visual cortex responsible for processing colour, motion, depth, and visual form.',
    alzheimerRelevance:
      'Established finding: relatively spared until late-stage typical AD, but selectively affected in Posterior Cortical Atrophy (PCA), an atypical AD presentation causing early visual deficits.',
    evidenceStatus:
      'Established (spared until Braak VI in typical AD; primary target in PCA syndrome).',
    structuralChanges:
      'Preserved in early typical AD; focal parieto-occipital atrophy in PCA.',
    relatedProteins: ['amyloid_beta'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [1.2, 0.2, -3.1],
  },
  {
    id: 'thalamus',
    name: 'Thalamus & Hypothalamus',
    shortName: 'Thalamus',
    latinName: 'Thalamus & Hypothalamus',
    primaryMeshName: 'Allen_thalamus_L',
    category: 'subcortical',
    showInNav: true,
    alzheimerPriority: 'secondary',
    function:
      'Central sensory-motor relay station, sleep-wake regulation, autonomic homeostasis, and limbic memory circuit relay (anterior nuclei).',
    alzheimerRelevance:
      'Established finding: anterior thalamic nuclei degenerate alongside the Papez memory circuit, and hypothalamic changes are associated with sleep and circadian rhythm disturbances in AD.',
    evidenceStatus:
      'Established anatomical involvement; causal role of early thalamic/hypothalamic dysfunction in circadian symptoms is actively studied.',
    structuralChanges:
      'Volume reduction in anterior and mediodorsal thalamic nuclei.',
    relatedProteins: ['tau', 'amyloid_beta'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [2.2, 0.3, 0.2],
  },
  {
    id: 'basal_ganglia',
    name: 'Basal Ganglia',
    shortName: 'Basal Ganglia',
    latinName: 'Nuclei basales (Caudate, Putamen, Pallidum)',
    primaryMeshName: 'Allen_putamen_L',
    category: 'subcortical',
    showInNav: true,
    alzheimerPriority: 'tertiary',
    function:
      'Regulates motor planning, procedural learning, habit formation, and reward-based decision-making.',
    alzheimerRelevance:
      'Established finding: striatal amyloid-β plaques occur in autosomal-dominant familial AD (PSEN1/PSEN2/APP) and in later stages of sporadic AD (Thal amyloid phase 3+).',
    evidenceStatus:
      'Established in Thal amyloid staging and familial AD cohorts.',
    relatedProteins: ['amyloid_beta', 'psen1', 'psen2'],
    references: [ALLEN_ATLAS_REF, NIA_AD_REF],
    cameraOffset: [2.3, 0.2, 1.0],
  },
  {
    id: 'corpus_callosum',
    name: 'Corpus Callosum',
    shortName: 'Corpus Callosum',
    latinName: 'Corpus callosum',
    primaryMeshName: 'Allen_corpus_callosum_L',
    category: 'subcortical',
    showInNav: true,
    alzheimerPriority: 'secondary',
    function:
      'Largest white-matter commissural tract, connecting homologous cortical regions between the left and right cerebral hemispheres.',
    alzheimerRelevance:
      'Established finding: diffusion MRI studies demonstrate reduced white-matter microstructural integrity in the splenium and genu secondary to cortical axonal degeneration.',
    evidenceStatus:
      'Established neuroimaging observation (Wallerian degeneration secondary to cortical pathology).',
    relatedProteins: ['tau'],
    references: [ALLEN_ATLAS_REF],
    cameraOffset: [2.5, 0.8, 0.0],
  },
  {
    id: 'cerebellum',
    name: 'Cerebellum',
    shortName: 'Cerebellum',
    latinName: 'Cerebellum',
    primaryMeshName: 'Allen_lateral_hemisphere_of_cerebellum_L',
    category: 'subcortical',
    showInNav: true,
    alzheimerPriority: 'tertiary',
    function:
      'Coordinates fine motor control, posture, balance, motor learning, and timing.',
    alzheimerRelevance:
      'Established finding: largely spared from neurofibrillary tangles in typical AD, making cerebellar grey matter the standard reference region for quantitative amyloid PET SUVR normalisation.',
    evidenceStatus:
      'Established neuroimaging & neuropathological standard (diffuse plaques may appear only in late Thal phases).',
    relatedProteins: [],
    references: [ALLEN_ATLAS_REF, NIA_AD_REF],
    cameraOffset: [1.8, -1.2, -2.4],
  },
  {
    id: 'brainstem',
    name: 'Brainstem',
    shortName: 'Brainstem',
    latinName: 'Truncus encephali (Midbrain, Pons, Medulla)',
    primaryMeshName: 'Allen_basilar_part_of_pons_L',
    category: 'subcortical',
    showInNav: true,
    alzheimerPriority: 'secondary',
    function:
      'Controls vital autonomic functions (breathing, heart rate), arousal, sleep-wake cycles, and houses cranial nerve and monoaminergic nuclei.',
    alzheimerRelevance:
      'Established/emerging research: the locus coeruleus (pons) exhibits hyperphosphorylated tau pathology very early in adulthood, and noradrenergic neuron loss correlates with cognitive decline in AD.',
    evidenceStatus:
      'Established locus coeruleus vulnerability in AD; whether pretangle tau in brainstem initiates cortical AD spread remains actively debated.',
    structuralChanges:
      'Neuronal loss in the locus coeruleus and dorsal raphe nuclei.',
    relatedProteins: ['tau'],
    references: [ALLEN_ATLAS_REF, BRAAK_1991_REF],
    cameraOffset: [2.0, -1.6, -0.6],
  },
]

/**
 * Maps an exact node/mesh name from Allen_M_Brain.glb to one of our
 * 13 anatomical BrainRegion IDs.
 */
export function mapAllenMeshToRegion(meshName: string): string | null {
  const n = meshName.toLowerCase()

  if (n.includes('hippocampus') && !n.includes('parahippocampal') && !n.includes('amygdalohippocampal')) {
    return 'hippocampus'
  }
  if (n.includes('fornix')) return 'hippocampus'

  if (
    n.includes('amygdal') ||
    n.includes('stria_terminalis') ||
    n.includes('central_nuclear_group') ||
    n.includes('basolateral_nucleus') ||
    n.includes('basomedial_nucleus') ||
    n.includes('anterior_cortical_nucleus') ||
    n.includes('posterior_cortical_nucleus') ||
    (n.includes('lateral_nucleus') && !n.includes('thal')) ||
    (n.includes('medial_nucleus') && !n.includes('thal'))
  ) {
    return 'amygdala'
  }

  if (
    n.includes('parahippocampal') ||
    n.includes('perirhinal') ||
    n.includes('piriform') ||
    n.includes('gyrus_ambiens')
  ) {
    return 'entorhinal_cortex'
  }

  if (n.includes('cingulate') && !n.includes('paracingulate')) {
    return 'cingulate_gyrus'
  }

  if (
    n.includes('cerebell') ||
    n.includes('paravermis') ||
    n.includes('white_matter_of_hindbrain')
  ) {
    return 'cerebellum'
  }

  if (
    n.includes('pons') ||
    n.includes('pontine') ||
    n.includes('medulla') ||
    n.includes('midbrain') ||
    n.includes('substantia_nigra') ||
    n.includes('red_nucleus') ||
    n.includes('colliculus') ||
    n.includes('cerebral_peduncle') ||
    n.includes('inferior_olive') ||
    n.includes('pretectal') ||
    n.includes('cerebral_aqueduct') ||
    n.includes('fourth_ventricle')
  ) {
    return 'brainstem'
  }

  if (n.includes('corpus_callosum') || n.includes('anterior_commissure')) {
    return 'corpus_callosum'
  }

  if (
    n.includes('thalamus') ||
    n.includes('hth') ||
    n.includes('hypothalamus') ||
    n.includes('geniculate') ||
    n.includes('habenular') ||
    n.includes('pineal') ||
    n.includes('mammillary') ||
    n.includes('mammillothalamic') ||
    n.includes('zona_incerta') ||
    n.includes('subthalamic') ||
    n.includes('third_ventricle') ||
    n.includes('midline_nuclear')
  ) {
    return 'thalamus'
  }

  if (
    n.includes('caudate') ||
    n.includes('putamen') ||
    n.includes('globus_pallidus') ||
    n.includes('nucleus_accumbens') ||
    n.includes('claustrum') ||
    n.includes('basal_forebrain') ||
    n.includes('septal_nuclei')
  ) {
    return 'basal_ganglia'
  }

  if (
    n.includes('frontal') ||
    n.includes('frontomarginal') ||
    n.includes('precentral') ||
    n.includes('orbital_gyrus') ||
    n.includes('gyrus_rectus') ||
    n.includes('rostral_gyrus') ||
    n.includes('subcallosal') ||
    n.includes('paracingulate') ||
    n.includes('olfactory') ||
    n.includes('paracentral_lobule_rostral')
  ) {
    return 'frontal_lobe'
  }

  if (
    n.includes('postcentral') ||
    n.includes('parietal') ||
    n.includes('supraparietal') ||
    n.includes('supramarginal') ||
    n.includes('angular_gyrus') ||
    n.includes('precuneus') ||
    n.includes('paracentral_lobule_caudal')
  ) {
    return 'parietal_lobe'
  }

  if (
    n.includes('temporal') ||
    n.includes('heschls') ||
    n.includes('planum_temporale') ||
    n.includes('planum_polare') ||
    n.includes('fusiform_gyrus_temporal') ||
    n.includes('insular') ||
    n.includes('limen_insula')
  ) {
    return 'temporal_lobe'
  }

  if (
    n.includes('occipital') ||
    n.includes('cuneus') ||
    n.includes('lingual_gyrus') ||
    n.includes('optic_')
  ) {
    return 'occipital_lobe'
  }

  if (n.includes('white_matter_of_forebrain') || n.includes('lateral_ventricle')) {
    return 'corpus_callosum'
  }

  return null
}

export default BRAIN_REGIONS
