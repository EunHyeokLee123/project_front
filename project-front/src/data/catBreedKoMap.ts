export const catBreedKoMap = {
  Abyssinian: '아비시니안',
  Aegean: '에게안',
  'American Bobtail': '아메리칸 밥테일',
  'American Shorthair': '아메리칸 쇼트헤어',
  'American Wirehair': '아메리칸 와이어헤어',
  'Aphrodite Giant': '아프로디테 자이언트',
  'Arabian Mau': '아라비안 마우',
  Asian: '아시안',
  'Australian Mist': '오스트레일리안 미스트',
  Bambino: '밤비노',
  'Bengal Cats': '벵갈',
  Birman: '버먼',
  Bombay: '봄베이',
  'Brazilian Shorthair': '브라질리안 쇼트헤어',
  'British Longhair': '브리티시 롱헤어',
  'British Shorthair': '브리티시 쇼트헤어',
  Burmese: '버미즈',
  Burmilla: '버밀라',
  'California Spangled': '캘리포니아 스팽글드',
  'Chantilly-Tiffany': '샹틸리-티파니',
  Chausie: '차우시',
  'Colorpoint Shorthair': '컬러포인트 쇼트헤어',
  'Cornish Rex': '코니시 렉스',
  Cyprus: '사이프러스',
  'Devon Rex': '데본 렉스',
  Donskoy: '돈스코이',
  'European Shorthair': '유러피안 쇼트헤어',
  Foldex: '폴덱스',
  'German Rex': '저먼 렉스',
  Highlander: '하이랜더',
  'Japanese Bobtail': '재패니즈 밥테일',
  Javanese: '자바니즈',
  'Khao Manee': '카오 마니',
  'Kurilian Bobtail': '쿠릴리안 밥테일',
  Lykoi: '라이코이',
  'Maine Coon': '메인쿤',
  Manx: '맹크스',
  'Mekong Bobtail': '메콩 밥테일',
  Nebelung: '네벨룽',
  Persian: '페르시안',
  Peterbald: '피터볼드',
  'Pixie-Bob': '픽시 밥',
  'Ragdoll Cats': '랙돌',
  'Russian Blue': '러시안 블루',
  Savannah: '사바나',
  'Scottish Fold': '스코티시 폴드',
  Serengeti: '세렝게티',
  Siberian: '시베리안',
  Singapura: '싱가푸라',
  Snowshoe: '스노우슈',
  Sokoke: '소코케',
  Somali: '소말리',
  Sphynx: '스핑크스',
  Tonkinese: '통키니즈',
  Toyger: '토이거',
  'Turkish Angora': '터키시 앙고라',
  'Turkish Van': '터키시 반',
  'Ukrainian Levkoy': '우크라이나 레브코이',
} as const

export type CatBreedKey = keyof typeof catBreedKoMap

export function getCatBreedKoLabel(name: string): string {
  const exact = catBreedKoMap[name as CatBreedKey]
  if (exact) return exact

  const normalizedName = normalizeBreedName(name)
  const matchedKey = Object.keys(catBreedKoMap).find(
    (key) => {
      const normalizedKey = normalizeBreedName(key)
      return (
        normalizedKey === normalizedName ||
        stripCatsSuffix(normalizedKey) === normalizedName ||
        normalizedKey === stripCatsSuffix(normalizedName)
      )
    },
  )

  return matchedKey ? catBreedKoMap[matchedKey as CatBreedKey] : name
}

function normalizeBreedName(value: string): string {
  return value.toLowerCase().replace(/[\s_-]+/g, '')
}

function stripCatsSuffix(value: string): string {
  return value.endsWith('cats') ? value.slice(0, -4) : value
}
