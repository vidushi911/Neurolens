export interface AtlasReference {
  database: string
  accessionOrId: string
  url: string
  accessedDate: string
}

export interface AtlasProteinData {
  id: string
  shortLabel: string
  name: string
  gene: string
  organism: string
  pdbIds: string[]
  uniprotId: string
  ncbiGeneId: string
  alphafoldId: string
  function: string
  alzheimerRole: string
  evidenceNote: string
  mechanism: string
  structureNote: string
  experimental: boolean
  accessedDate: string
}
