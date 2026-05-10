import { breedKoMap, getBreedKoLabel } from '../data/breed-ko-map'
import { getCatBreedKoLabel } from '../data/catBreedKoMap'
import type { RawRecord } from '../types/animals'
import type {
  BreedDetailApiResponse,
  BreedFact,
  BreedKind,
  BreedListApiResponse,
  NormalizedBreedDetail,
  NormalizedBreedItem,
  NormalizedBreedList,
} from '../types/breeds'

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined
  const text = String(value).trim()
  return text || undefined
}

function humanizeKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function normalizeKind(kind: unknown, raw: RawRecord): BreedKind {
  if (raw.breed_key) return 'dog'
  if (raw.name) return 'cat'
  if (kind === 'dog' || kind === 'cat') return kind
  return 'dog'
}

function normalizeBreedKey(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, '')
}

function getDogBreedDisplayName(name: string): string {
  const exact = getBreedKoLabel(name)
  if (exact !== name) return exact

  const normalizedName = normalizeBreedKey(name)
  const matchedKey = Object.keys(breedKoMap).find(
    (key) => normalizeBreedKey(key) === normalizedName,
  )

  return matchedKey
    ? breedKoMap[matchedKey as keyof typeof breedKoMap]
    : name
}

function getBreedDisplayName(name: string, kind: BreedKind): string {
  return kind === 'dog' ? getDogBreedDisplayName(name) : getCatBreedKoLabel(name)
}

export function normalizeBreedItem(
  raw: RawRecord,
  fallbackKind: BreedKind = 'dog',
): NormalizedBreedItem {
  const name = asString(raw.breed_key) ?? asString(raw.name) ?? '이름 미상'
  const kind = normalizeKind(raw.kind ?? fallbackKind, raw)

  return {
    displayName: getBreedDisplayName(name, kind),
    id: `${kind}-${name}`,
    name,
    kind,
    imageUrl: asString(raw.img) ?? asString(raw.image) ?? asString(raw.imageUrl),
    raw,
  }
}

export function normalizeBreedList(
  response: BreedListApiResponse,
  fallbackKind: BreedKind,
): NormalizedBreedList {
  const items = (response.items ?? [])
    .filter(isRecord)
    .map((item) => normalizeBreedItem(item, response.kind ?? fallbackKind))

  return {
    items,
    page: response.page ?? 1,
    totalPages: response.total_pages ?? 1,
    totalItems: response.total_items ?? items.length,
    hasNext: Boolean(response.has_next),
    hasPrev: Boolean(response.has_prev),
  }
}

export function normalizeBreedBanners(response: RawRecord): NormalizedBreedItem[] {
  const maybeItems = response.items
  const items = Array.isArray(maybeItems)
    ? maybeItems
    : isRecord(maybeItems) && Array.isArray(maybeItems.items)
      ? maybeItems.items
      : []

  return items.filter(isRecord).map((item) => normalizeBreedItem(item))
}

export function normalizeBreedDetail(
  response: BreedDetailApiResponse,
  fallbackKind: BreedKind,
): NormalizedBreedDetail {
  const raw = response.detail ?? {}
  const kind = response.kind ?? fallbackKind
  const mappedBreed =
    response.mapped_breed ??
    asString(raw.breed_key) ??
    asString(raw.name) ??
    response.input ??
    '품종 정보'
  const hiddenKeys = new Set(['img', 'image', 'imageUrl', 'breed_key', 'name'])
  const facts: BreedFact[] = Object.entries(raw)
    .filter(([key, value]) => !hiddenKeys.has(key) && asString(value))
    .map(([key, value]) => ({
      key,
      label: humanizeKey(key),
      value: asString(value) ?? '',
    }))

  return {
    displayName: getBreedDisplayName(mappedBreed, kind),
    kind,
    input: response.input,
    mappedBreed,
    imageUrl: asString(raw.img) ?? asString(raw.image) ?? asString(raw.imageUrl),
    facts,
    raw,
  }
}
