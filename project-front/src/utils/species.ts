import {
  CAT_SEARCH_BREEDS,
  DOG_SEARCH_BREEDS,
  type BreedSuggestion,
} from '../data/constants'
import type { SearchKind } from '../types/animals'
import type { BreedKind } from '../types/breeds'

export function toBreedKind(kind?: SearchKind | null): BreedKind | undefined {
  if (kind === '개') return 'dog'
  if (kind === '고양이') return 'cat'
  return undefined
}

export function toSearchKind(kind?: BreedKind | null): SearchKind | undefined {
  if (kind === 'dog') return '개'
  if (kind === 'cat') return '고양이'
  return undefined
}

export function getBreedSuggestions(kind?: SearchKind | null): BreedSuggestion[] {
  if (kind === '개') return DOG_SEARCH_BREEDS
  if (kind === '고양이') return CAT_SEARCH_BREEDS
  return [...DOG_SEARCH_BREEDS, ...CAT_SEARCH_BREEDS]
}

export function getBreedDisplayName(value?: string | string[] | null): string {
  const first = Array.isArray(value) ? value[0] : value
  if (!first) return ''
  const option = getBreedSuggestions().find(
    (item) => item.value === first || item.label === first,
  )
  return option?.label ?? first
}
