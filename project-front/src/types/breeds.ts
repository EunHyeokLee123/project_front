import type { RawRecord } from './animals'

export type BreedKind = 'dog' | 'cat'

export type BreedListApiResponse = {
  kind?: BreedKind
  page?: number
  size?: number
  total_items?: number
  total_pages?: number
  has_next?: boolean
  has_prev?: boolean
  items?: RawRecord[]
}

export type BreedDetailApiResponse = {
  kind?: BreedKind
  input?: string
  mapped_breed?: string
  detail?: RawRecord
}

export type NormalizedBreedItem = {
  displayName: string
  id: string
  name: string
  kind: BreedKind
  imageUrl?: string
  raw: RawRecord
}

export type NormalizedBreedList = {
  items: NormalizedBreedItem[]
  page: number
  totalPages: number
  totalItems: number
  hasNext: boolean
  hasPrev: boolean
}

export type BreedFact = {
  key: string
  label: string
  value: string
}

export type NormalizedBreedDetail = {
  displayName: string
  kind: BreedKind
  input?: string
  mappedBreed: string
  imageUrl?: string
  facts: BreedFact[]
  raw: RawRecord
}
