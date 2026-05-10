import { apiRequest } from './client'
import type {
  AnimalSearchFilter,
  AnimalSearchTextRequest,
  BreedRecommendationApiResponse,
  BreedRecommendRequest,
  RawRecord,
  SearchApiResponse,
} from '../types/animals'

export function searchAnimalsByText(
  payload: AnimalSearchTextRequest,
): Promise<SearchApiResponse> {
  return apiRequest<SearchApiResponse>('/animal/search', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function searchAnimalsByFilter(
  payload: AnimalSearchFilter,
): Promise<SearchApiResponse> {
  return apiRequest<SearchApiResponse>('/animal/search/filter', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function recommendDogBreeds(
  payload: BreedRecommendRequest,
): Promise<BreedRecommendationApiResponse> {
  return apiRequest<BreedRecommendationApiResponse>('/animal/recommend/dog', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function recommendCatBreeds(
  payload: BreedRecommendRequest,
): Promise<BreedRecommendationApiResponse> {
  return apiRequest<BreedRecommendationApiResponse>('/animal/recommend/cat', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getStrayBanner(): Promise<RawRecord> {
  return apiRequest<RawRecord>('/detail/banner/stray')
}
