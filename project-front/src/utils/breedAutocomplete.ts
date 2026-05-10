import { breedKoMap } from '../data/breed-ko-map'
import { catBreedKoMap } from '../data/catBreedKoMap'
import type { BreedKind } from '../types/breeds'

export type BreedSearchCandidate = {
  kind: BreedKind
  label: string
  name: string
  score: number
}

type BreedCandidateBase = Omit<BreedSearchCandidate, 'score'>

type IndexedBreedCandidate = BreedCandidateBase & {
  normalizedLabel: string
  normalizedName: string
}

const dogCandidates: IndexedBreedCandidate[] = Object.entries(breedKoMap).map(
  ([name, label]) => ({
    kind: 'dog',
    label,
    name,
    normalizedLabel: normalizeSearchText(label),
    normalizedName: normalizeSearchText(name),
  }),
)

const catCandidates: IndexedBreedCandidate[] = Object.entries(catBreedKoMap).map(
  ([name, label]) => ({
    kind: 'cat',
    label,
    name,
    normalizedLabel: normalizeSearchText(label),
    normalizedName: normalizeSearchText(name),
  }),
)

export function getBreedSearchCandidates(
  kind: BreedKind,
  query: string,
): BreedSearchCandidate[] {
  const normalizedQuery = normalizeSearchText(query)
  if (!normalizedQuery) return []

  const candidates = kind === 'dog' ? dogCandidates : catCandidates

  return candidates
    .map((candidate) => ({
      candidate,
      score: getMatchScore(candidate, normalizedQuery),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.candidate.label.localeCompare(b.candidate.label, 'ko')
    })
    .slice(0, 8)
    .map((item) => ({
      kind: item.candidate.kind,
      label: item.candidate.label,
      name: item.candidate.name,
      score: item.score,
    }))
}

function getMatchScore(
  candidate: IndexedBreedCandidate,
  normalizedQuery: string,
): number {
  if (candidate.normalizedLabel === normalizedQuery) return 100
  if (candidate.normalizedLabel.startsWith(normalizedQuery)) return 80
  if (candidate.normalizedLabel.includes(normalizedQuery)) return 60
  if (candidate.normalizedName.startsWith(normalizedQuery)) return 45
  if (candidate.normalizedName.includes(normalizedQuery)) return 30

  return getFuzzyScore(
    normalizedQuery,
    candidate.normalizedLabel,
    candidate.normalizedName,
  )
}

function getFuzzyScore(
  normalizedQuery: string,
  normalizedLabel: string,
  normalizedName: string,
): number {
  if (normalizedQuery.length < 3) return 0

  const maxDistance = getAllowedDistance(normalizedQuery.length)
  const labelDistance = boundedLevenshtein(
    normalizedQuery,
    normalizedLabel,
    maxDistance,
  )

  if (labelDistance <= maxDistance) {
    return Math.max(20, 68 - labelDistance * 10)
  }

  const nameDistance = boundedLevenshtein(
    normalizedQuery,
    normalizedName,
    maxDistance,
  )

  if (nameDistance <= maxDistance) {
    return Math.max(12, 36 - nameDistance * 6)
  }

  return 0
}

function normalizeSearchText(value: string): string {
  return applyKoreanSearchCorrections(
    value
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[\s_-]+/g, '')
      .trim(),
  )
}

function applyKoreanSearchCorrections(value: string): string {
  return value
    .replace(/스텐/g, '스탠')
    .replace(/스탠다드/g, '스탠더드')
    .replace(/스텐다드/g, '스탠더드')
    .replace(/슈나우져/g, '슈나우저')
    .replace(/말티스/g, '말티즈')
    .replace(/몰티즈/g, '말티즈')
    .replace(/닥스훈드/g, '닥스훈트')
    .replace(/시츄/g, '시추')
    .replace(/웰쉬/g, '웰시')
    .replace(/져/g, '저')
    .replace(/쟈/g, '자')
    .replace(/쥬/g, '주')
    .replace(/챠/g, '차')
    .replace(/쵸/g, '초')
    .replace(/쳐/g, '처')
}

function getAllowedDistance(length: number): number {
  if (length <= 4) return 1
  if (length <= 8) return 2
  return 3
}

function boundedLevenshtein(a: string, b: string, maxDistance: number): number {
  if (Math.abs(a.length - b.length) > maxDistance) {
    return maxDistance + 1
  }

  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    let rowMin = current[0]

    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1
      const value = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + substitutionCost,
      )
      current[j] = value
      rowMin = Math.min(rowMin, value)
    }

    if (rowMin > maxDistance) return maxDistance + 1
    previous = current
  }

  return previous[b.length]
}
