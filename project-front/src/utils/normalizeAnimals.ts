import type {
  AnimalSearchFilter,
  BaseColor,
  ExtractedFilters,
  MatchType,
  NormalizedAnimal,
  NormalizedSearchResult,
  RawRecord,
  SearchApiResponse,
  SearchKind,
  Sido,
} from '../types/animals'

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined
  const text = String(value).trim()
  return text || undefined
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return undefined
}

function firstString(record: RawRecord, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = asString(record[key])
    if (value) return value
  }
  return undefined
}

function normalizeTag(value: string | undefined): string | undefined {
  return value?.replace(/\s+/g, ' ').trim()
}

function uniqueById(items: NormalizedAnimal[]): NormalizedAnimal[] {
  const seen = new Set<string>()
  return items.filter((item, index) => {
    const key = item.id || `${item.breedLabel ?? 'animal'}-${index}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function normalizeKind(value: unknown): SearchKind | null {
  if (value === '개' || value === '고양이') return value
  return null
}

function normalizeColors(value: unknown): BaseColor[] {
  const raw = Array.isArray(value) ? value : asString(value)?.split(',') ?? []
  return raw
    .map((item) => asString(item))
    .filter((item): item is BaseColor =>
      ['갈색', '검정색', '노란색', '주황색', '회색', '흰색'].includes(item ?? ''),
    )
}

export function normalizeFilterPayload(value: unknown): ExtractedFilters {
  const record = isRecord(value) ? value : {}
  const breedValue = record.breed
  const normalizedBreed =
    Array.isArray(breedValue) || typeof breedValue === 'string'
      ? breedValue
      : null

  return {
    sido: asString(record.sido) as Sido | undefined,
    kind: normalizeKind(record.kind),
    breed: normalizedBreed,
    colors: normalizeColors(record.colors),
    normalized_text: asString(record.normalized_text),
    source: asString(record.source),
    region_debug: record.region_debug,
    breed_before_llm: record.breed_before_llm,
  }
}

export function normalizeAnimal(
  raw: RawRecord,
  matchType: MatchType,
): NormalizedAnimal {
  const kind = firstString(raw, ['up_kind_nm', 'kind', 'species'])
  const breedLabel = firstString(raw, ['kind_nm', 'breed', 'breed_name'])
  const location = firstString(raw, ['care_addr', 'org_nm', 'sido'])
  const careName = firstString(raw, ['care_nm', 'care_name', 'shelter_name'])
  const age = firstString(raw, ['age', 'age_nm'])
  const sex = firstString(raw, ['sex_cd', 'sex', 'gender'])
  const weight = firstString(raw, ['weight', 'weight_nm'])
  const tags = [
    normalizeTag(kind),
    normalizeTag(breedLabel),
    normalizeTag(location?.split(' ')[0]),
    normalizeTag(age),
  ].filter((tag): tag is string => Boolean(tag))

  return {
    id:
      firstString(raw, ['desertion_no', 'notice_no', 'id']) ??
      `${breedLabel ?? 'animal'}-${Math.random().toString(36).slice(2)}`,
    imageUrl: firstString(raw, ['popfile1', 'imageUrl', 'img', 'image']),
    kind,
    breedLabel,
    location,
    careName,
    careTel: firstString(raw, ['care_tel', 'careTel', 'tel']),
    age,
    sex,
    weight,
    happenPlace: firstString(raw, ['happen_place', 'happenPlace']),
    noticeNo: firstString(raw, ['notice_no', 'noticeNo']),
    noticeUrl: firstString(raw, ['notice_url', 'noticeUrl', 'url']),
    tags,
    scores: {
      total: asNumber(raw.total_score),
      breed: asNumber(raw.breed_score),
      color: asNumber(raw.color_score),
    },
    matchType,
    raw,
  }
}

export function normalizeSearchResponse(
  response: SearchApiResponse,
): NormalizedSearchResult {
  const directRaw = response.results?.direct_results ?? []
  const modelRaw = response.results?.model_results ?? []
  const direct = directRaw.map((item) => normalizeAnimal(item, 'direct'))
  const model = modelRaw.map((item) => normalizeAnimal(item, 'model'))
  const filterSource =
    response.filters ?? response.extracted_filters ?? (response as RawRecord).filter

  return {
    all: uniqueById([...direct, ...model]),
    breedInfo: response.breed_info,
    direct,
    model,
    filters: normalizeFilterPayload(filterSource),
  }
}

export function normalizeBannerAnimals(response: RawRecord): NormalizedAnimal[] {
  const maybeItems = response.items
  const items = Array.isArray(maybeItems)
    ? maybeItems
    : isRecord(maybeItems) && Array.isArray(maybeItems.items)
      ? maybeItems.items
      : []

  return items
    .filter(isRecord)
    .map((item) => normalizeAnimal(item, 'direct'))
}

export function toFilterRequest(filters: ExtractedFilters): AnimalSearchFilter {
  return {
    sido: filters.sido ?? null,
    kind: filters.kind ?? null,
    breed: filters.breed ?? null,
    colors: filters.colors ?? [],
  }
}
