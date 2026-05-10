import { apiRequest } from './client'
import type { RawRecord } from '../types/animals'
import type {
  BreedDetailApiResponse,
  BreedKind,
  BreedListApiResponse,
} from '../types/breeds'

export function getDetailBanner(): Promise<RawRecord> {
  return apiRequest<RawRecord>('/detail/banner/detail')
}

export function getBreeds(
  kind: BreedKind,
  page: number,
): Promise<BreedListApiResponse> {
  return apiRequest<BreedListApiResponse>(
    `/detail/breeds?kind=${kind}&page=${page}`,
  )
}

export function searchBreed(
  kind: BreedKind,
  breedName: string,
): Promise<BreedDetailApiResponse> {
  return apiRequest<BreedDetailApiResponse>(
    `/detail/breeds/search?kind=${kind}&breed_name=${encodeURIComponent(
      breedName,
    )}`,
  )
}

export function getBreedDetail(
  kind: BreedKind,
  breedName: string,
): Promise<BreedDetailApiResponse> {
  return apiRequest<BreedDetailApiResponse>(
    `/detail/breeds/detail?kind=${kind}&breed_name=${encodeURIComponent(
      breedName,
    )}`,
  )
}
