import { breedKoMap, getBreedKoLabel } from '../data/breed-ko-map'
import { getCatBreedKoLabel } from '../data/catBreedKoMap'
import type {
  BreedRecommendationApiItem,
  BreedRecommendationApiResponse,
  BreedRecommendationKind,
  NormalizedBreedRecommendation,
  NormalizedBreedRecommendationResult,
  RawRecord,
} from '../types/animals'

function asString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined
  const text = String(value).trim()
  return text || undefined
}

function normalizeKind(
  value: unknown,
  fallback: BreedRecommendationKind,
): BreedRecommendationKind {
  return value === 'dog' || value === 'cat' ? value : fallback
}

function getDisplayName(name: string, kind: BreedRecommendationKind): string {
  if (kind === 'cat') return getCatBreedKoLabel(name)

  const exact = getBreedKoLabel(name)
  if (exact !== name) return exact

  const normalizedName = name.toLowerCase().replace(/[\s_-]+/g, '')
  const matchedKey = Object.keys(breedKoMap).find(
    (key) => key.toLowerCase().replace(/[\s_-]+/g, '') === normalizedName,
  )

  return matchedKey
    ? breedKoMap[matchedKey as keyof typeof breedKoMap]
    : name
}

function normalizeDetailRoute(
  route: string | undefined,
  kind: BreedRecommendationKind,
  breedName: string,
) {
  if (route) return route
  return `/breeds/${kind}/${encodeURIComponent(breedName)}`
}

function normalizeRecommendation(
  item: BreedRecommendationApiItem,
  index: number,
  fallbackKind: BreedRecommendationKind,
): NormalizedBreedRecommendation | null {
  const kind = normalizeKind(item.kind, fallbackKind)
  const breedName =
    asString(item.breed_name) ?? asString(item.display_name) ?? undefined

  if (!breedName) return null

  const parsedRank = Number(item.rank)
  const rank = Number.isFinite(parsedRank) ? parsedRank : index + 1
  const displaySource = asString(item.display_name) ?? breedName
  const displayName = getDisplayName(displaySource, kind)

  return {
    id: `${kind}-${breedName}-${rank}`,
    rank,
    kind,
    breedName,
    displayName,
    imageUrl: asString(item.image_url),
    detailRoute: normalizeDetailRoute(
      asString(item.detail_route),
      kind,
      breedName,
    ),
    detailApi: asString(item.detail_api),
    raw: item as unknown as RawRecord,
  }
}

export function normalizeBreedRecommendationResponse(
  response: BreedRecommendationApiResponse,
): NormalizedBreedRecommendationResult {
  const kind = normalizeKind(response.kind, 'dog')
  const recommendations = (response.recommendations ?? [])
    .map((item, index) => normalizeRecommendation(item, index, kind))
    .filter(
      (item): item is NormalizedBreedRecommendation => item !== null,
    )

  return {
    kind,
    query: asString(response.query) ?? '',
    recommendations,
  }
}
