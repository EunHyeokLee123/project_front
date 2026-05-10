export type Sido =
  | '서울'
  | '부산'
  | '대구'
  | '인천'
  | '광주'
  | '대전'
  | '울산'
  | '세종'
  | '경기'
  | '강원'
  | '충북'
  | '충남'
  | '전북'
  | '전남'
  | '경북'
  | '경남'
  | '제주'

export type SearchKind = '개' | '고양이'

export type BaseColor =
  | '갈색'
  | '검정색'
  | '노란색'
  | '주황색'
  | '회색'
  | '흰색'

export type MatchType = 'direct' | 'model'

export type RawRecord = Record<string, unknown>

export type AnimalSearchTextRequest = {
  text: string
  use_llm?: boolean
}

export type BreedRecommendRequest = {
  text: string
  limit?: number
  use_llm?: boolean
  include_debug?: boolean
}

export type AnimalSearchFilter = {
  sido?: Sido | null
  kind?: SearchKind | null
  breed?: string | string[] | null
  colors: BaseColor[]
}

export type ExtractedFilters = AnimalSearchFilter & {
  normalized_text?: string
  source?: string
  region_debug?: unknown
  breed_before_llm?: unknown
}

export type SearchApiResponse = {
  breed_info?: SearchBreedInfo
  filters?: RawRecord
  extracted_filters?: RawRecord
  results?: {
    direct_results?: RawRecord[]
    model_results?: RawRecord[]
  }
  detail?: unknown
  message?: string
}

export type SearchBreedInfo = {
  requested_breed_name?: string
  detail_kind?: 'dog' | 'cat'
  mapped_breed?: string
  search_breed?: string
  detail_route?: string
  detail_button?: {
    label?: string
    route?: string
    kind?: 'dog' | 'cat'
    breed_name?: string
  }
  summary?: {
    title?: string
    description?: string
    highlights?: string[]
    source?: string
  }
  detail?: RawRecord
}

export type BreedRecommendationKind = 'dog' | 'cat'

export type BreedRecommendationApiItem = {
  rank?: number
  kind?: BreedRecommendationKind
  breed_name?: string
  display_name?: string
  image_url?: string
  detail_route?: string
  detail_api?: string
}

export type BreedRecommendationApiResponse = {
  kind: BreedRecommendationKind
  query?: string
  limit?: number
  filters?: RawRecord
  recommendations?: BreedRecommendationApiItem[]
  debug?: unknown
}

export type NormalizedBreedRecommendation = {
  id: string
  rank: number
  kind: BreedRecommendationKind
  breedName: string
  displayName: string
  imageUrl?: string
  detailRoute: string
  detailApi?: string
  raw: RawRecord
}

export type NormalizedBreedRecommendationResult = {
  kind: BreedRecommendationKind
  query: string
  recommendations: NormalizedBreedRecommendation[]
}

export type AnimalScoreSet = {
  total?: number
  breed?: number
  color?: number
}

export type NormalizedAnimal = {
  id: string
  imageUrl?: string
  kind?: string
  breedLabel?: string
  location?: string
  careName?: string
  careTel?: string
  age?: string
  sex?: string
  weight?: string
  happenPlace?: string
  noticeNo?: string
  noticeUrl?: string
  tags: string[]
  scores: AnimalScoreSet
  matchType: MatchType
  raw: RawRecord
}

export type NormalizedSearchResult = {
  all: NormalizedAnimal[]
  breedInfo?: SearchBreedInfo
  direct: NormalizedAnimal[]
  model: NormalizedAnimal[]
  filters: ExtractedFilters
}
