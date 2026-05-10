import type { BaseColor, SearchKind, Sido } from "../types/animals";
import type { BreedKind } from "../types/breeds";

export const SIDO_OPTIONS: Sido[] = [
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "세종",
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주",
];

export const SEARCH_KIND_OPTIONS: SearchKind[] = ["개", "고양이"];

export const BREED_KIND_OPTIONS: BreedKind[] = ["dog", "cat"];

export const COLOR_OPTIONS: BaseColor[] = [
  "갈색",
  "검정색",
  "노란색",
  "주황색",
  "회색",
  "흰색",
];

export const SUGGESTED_PROMPTS = [
  "서울에 사는 하얀 말티즈를 찾아줘",
  "부산에서 만날 수 있는 검은 고양이를 찾아줘",
  "대전에 있는 갈색 닥스훈트를 추천해줘",
  "경기에서 함께할 하얀 페르시안을 찾아줘",
];

export type BreedSuggestion = {
  value: string;
  label: string;
  kind: SearchKind;
};

export const DOG_SEARCH_BREEDS: BreedSuggestion[] = [
  { value: "beagle", label: "비글", kind: "개" },
  { value: "bichon_frise", label: "비숑프리제", kind: "개" },
  { value: "border_collie", label: "보더콜리", kind: "개" },
  { value: "boston_bull", label: "보스턴불", kind: "개" },
  { value: "chihuahua", label: "치와와", kind: "개" },
  { value: "chow", label: "차우차우", kind: "개" },
  { value: "cocker_spaniel", label: "코커스패니얼", kind: "개" },
  { value: "dachshund", label: "닥스훈트", kind: "개" },
  { value: "french_bulldog", label: "프렌치불독", kind: "개" },
  { value: "german_shepherd", label: "저먼셰퍼드", kind: "개" },
  { value: "golden_retriever", label: "골든리트리버", kind: "개" },
  { value: "italian_greyhound", label: "이탈리안그레이하운드", kind: "개" },
  { value: "jindo_dog", label: "진돗개", kind: "개" },
  { value: "labrador_retriever", label: "래브라도리트리버", kind: "개" },
  { value: "maltese_dog", label: "말티즈", kind: "개" },
  { value: "papillon", label: "파피용", kind: "개" },
  { value: "pekinese", label: "페키니즈", kind: "개" },
  { value: "pomeranian", label: "포메라니안", kind: "개" },
  { value: "poodle", label: "푸들", kind: "개" },
  { value: "pug", label: "퍼그", kind: "개" },
  { value: "samoyed", label: "사모예드", kind: "개" },
  { value: "schnauzer", label: "슈나우저", kind: "개" },
  { value: "shiba_inu", label: "시바이누", kind: "개" },
  { value: "shih_tzu", label: "시츄", kind: "개" },
  { value: "siberian_husky", label: "시베리안허스키", kind: "개" },
  { value: "welsh_corgi", label: "웰시코기", kind: "개" },
  { value: "yorkshire_terrier", label: "요크셔테리어", kind: "개" },
  { value: "other", label: "기타", kind: "개" },
];

export const CAT_SEARCH_BREEDS: BreedSuggestion[] = [
  { value: "abyssinian", label: "아비시니안", kind: "고양이" },
  { value: "american_shorthair", label: "아메리칸숏헤어", kind: "고양이" },
  { value: "bengal", label: "벵갈", kind: "고양이" },
  { value: "birman", label: "버만", kind: "고양이" },
  { value: "bombay", label: "봄베이", kind: "고양이" },
  { value: "british_shorthair", label: "브리티시숏헤어", kind: "고양이" },
  { value: "cornish_rex", label: "코니시렉스", kind: "고양이" },
  { value: "devon_rex", label: "데본렉스", kind: "고양이" },
  { value: "domestic", label: "코리안숏헤어", kind: "고양이" },
  { value: "maine_coon", label: "메인쿤", kind: "고양이" },
  { value: "munchkin", label: "먼치킨", kind: "고양이" },
  { value: "norwegian_forest_cat", label: "노르웨이숲", kind: "고양이" },
  { value: "persian", label: "페르시안", kind: "고양이" },
  { value: "ragdoll", label: "랙돌", kind: "고양이" },
  { value: "russian_blue", label: "러시안블루", kind: "고양이" },
  { value: "scottish_fold", label: "스코티시폴드", kind: "고양이" },
  { value: "siamese", label: "샴", kind: "고양이" },
  { value: "sphynx", label: "스핑크스", kind: "고양이" },
  { value: "turkish_angora", label: "터키시앙고라", kind: "고양이" },
  { value: "turkish_van", label: "터키시반", kind: "고양이" },
  { value: "others", label: "기타", kind: "고양이" },
];
