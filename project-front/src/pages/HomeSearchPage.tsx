import { useEffect, useMemo, useRef, useState } from "react";
import {
  getStrayBanner,
  recommendCatBreeds,
  recommendDogBreeds,
  searchAnimalsByFilter,
  searchAnimalsByText,
} from "../api/animals";
import { ApiError } from "../api/client";
import { getDetailBanner } from "../api/breeds";
import { AnimalCard } from "../components/animals/AnimalCard";
import { AnimalDetailModal } from "../components/animals/AnimalDetailModal";
import {
  AnimalResultTabs,
  type ResultTab,
} from "../components/animals/AnimalResultTabs";
import type { BannerCardItem } from "../components/banners/BannerRail";
import { SideCarousel } from "../components/banners/SideCarousel";
import { BreedRecommendationCard } from "../components/breeds/BreedRecommendationCard";
import {
  ExtractedFilterChips,
  type FilterChipKey,
} from "../components/search/ExtractedFilterChips";
import { BreedRecommendComposer } from "../components/search/BreedRecommendComposer";
import { BreedSummaryCard } from "../components/search/BreedSummaryCard";
import { FilterDrawer } from "../components/search/FilterDrawer";
import { SearchComposer } from "../components/search/SearchComposer";
import type {
  AnimalSearchFilter,
  BreedRecommendationKind,
  ExtractedFilters,
  NormalizedAnimal,
  NormalizedBreedRecommendationResult,
  NormalizedSearchResult,
} from "../types/animals";
import type { NormalizedBreedItem } from "../types/breeds";
import {
  normalizeBannerAnimals,
  normalizeSearchResponse,
  toFilterRequest,
} from "../utils/normalizeAnimals";
import { normalizeBreedRecommendationResponse } from "../utils/normalizeBreedRecommendations";
import { normalizeBreedBanners } from "../utils/normalizeBreeds";

type HomeSearchPageProps = {
  initialPrompt?: string;
  hideStickyUi?: boolean;
};

type SearchStatus =
  | "idle"
  | "loading"
  | "success"
  | "empty"
  | "error"
  | "kind-error";

type RailState<T> = {
  items: T[];
  status: "idle" | "loading" | "success" | "error";
};

type SearchMode = "chat" | "filter" | "recommend";

const initialFilters: AnimalSearchFilter = {
  sido: null,
  kind: "개",
  breed: null,
  colors: [],
};

export function HomeSearchPage({
  initialPrompt = "",
  hideStickyUi = false,
}: HomeSearchPageProps) {
  const filterRef = useRef<HTMLDivElement>(null);
  const [searchMode, setSearchMode] = useState<SearchMode>("chat");
  const [result, setResult] = useState<NormalizedSearchResult | null>(null);
  const [breedRecommendationResult, setBreedRecommendationResult] =
    useState<NormalizedBreedRecommendationResult | null>(null);
  const [filters, setFilters] = useState<ExtractedFilters>({
    ...initialFilters,
    colors: [],
  });
  const [activeTab, setActiveTab] = useState<ResultTab>("all");
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [message, setMessage] = useState("");
  const [filterError, setFilterError] = useState("");
  const [selectedAnimal, setSelectedAnimal] = useState<NormalizedAnimal | null>(
    null,
  );
  const [page, setPage] = useState(1);
  const [strayRail, setStrayRail] = useState<RailState<NormalizedAnimal>>({
    items: [],
    status: "loading",
  });
  const [breedRail, setBreedRail] = useState<RailState<NormalizedBreedItem>>({
    items: [],
    status: "loading",
  });

  async function loadStrayRail() {
    try {
      const response = await getStrayBanner();
      setStrayRail({
        items: normalizeBannerAnimals(response),
        status: "success",
      });
    } catch {
      setStrayRail({ items: [], status: "error" });
    }
  }

  async function loadBreedRail() {
    try {
      const response = await getDetailBanner();
      setBreedRail({
        items: normalizeBreedBanners(response),
        status: "success",
      });
    } catch {
      setBreedRail({ items: [], status: "error" });
    }
  }

  useEffect(() => {
    let ignore = false;

    getStrayBanner()
      .then((response) => {
        if (!ignore) {
          setStrayRail({
            items: normalizeBannerAnimals(response),
            status: "success",
          });
        }
      })
      .catch(() => {
        if (!ignore) setStrayRail({ items: [], status: "error" });
      });

    getDetailBanner()
      .then((response) => {
        if (!ignore) {
          setBreedRail({
            items: normalizeBreedBanners(response),
            status: "success",
          });
        }
      })
      .catch(() => {
        if (!ignore) setBreedRail({ items: [], status: "error" });
      });

    return () => {
      ignore = true;
    };
  }, []);

  const visibleAnimals = useMemo(() => {
    if (!result) return [];
    return result[activeTab];
  }, [activeTab, result]);

  const counts = useMemo(
    () => ({
      all: result?.all.length ?? 0,
      direct: result?.direct.length ?? 0,
      model: result?.model.length ?? 0,
    }),
    [result],
  );

  const pageCount = useMemo(() => {
    if (!visibleAnimals.length) return 1;
    return Math.max(1, Math.ceil(visibleAnimals.length / 4));
  }, [visibleAnimals.length]);

  const hideSimilarityForFilterResult = useMemo(() => {
    if (searchMode !== "filter") return false;

    const breedValues = Array.isArray(filters.breed)
      ? filters.breed
      : [filters.breed];
    const normalizedBreedValues = breedValues
      .map((value) => String(value ?? "").trim().toLowerCase())
      .filter(Boolean);

    // 품종을 고르지 않았거나(전체 품종), 기타를 선택한 경우 유사도는 의미가 약해 숨김.
    if (!normalizedBreedValues.length) return true;
    return normalizedBreedValues.some(
      (value) => value === "other" || value === "others" || value === "기타",
    );
  }, [filters.breed, searchMode]);

  const pagedAnimals = useMemo(() => {
    const startIndex = (page - 1) * 4;
    return visibleAnimals.slice(startIndex, startIndex + 4);
  }, [page, visibleAnimals]);

  const activeFilterRequest = useMemo(() => {
    const request = toFilterRequest(filters);
    return {
      ...request,
      kind: request.kind ?? "개",
      colors: [],
    };
  }, [filters]);
  const filterKey = JSON.stringify(activeFilterRequest);

  const strayCards = useMemo<BannerCardItem[]>(
    () =>
      strayRail.items.map((animal) => {
        const desertionNo =
          animal.raw.desertion_no === null ||
          animal.raw.desertion_no === undefined
            ? ""
            : String(animal.raw.desertion_no);

        return {
          badge: animal.kind,
          href: desertionNo
            ? `https://nyangmong.com/stray/detail/${desertionNo}`
            : undefined,
          id: `stray-${animal.id}`,
          imageUrl: animal.imageUrl,
          subtitle: animal.location ?? animal.careName,
          target: "_blank",
          title: animal.breedLabel ?? animal.kind ?? "보호 중인 아이",
        };
      }),
    [strayRail.items],
  );

  const breedCards = useMemo<BannerCardItem[]>(
    () =>
      breedRail.items.map((breed) => ({
        // badge: breed.kind === "dog" ? "강아지" : "고양이",
        href: `#/breeds/${breed.kind}/${encodeURIComponent(breed.name)}`,
        id: breed.id,
        imageUrl: breed.imageUrl,
        title: breed.displayName,
      })),
    [breedRail.items],
  );

  async function runTextSearch(text: string, useLlm: boolean) {
    const trimmed = text.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage(
        "검색어를 입력해주세요. 지역, 종, 색상을 함께 쓰면 더 정확합니다.",
      );
      return;
    }
    if (trimmed.length > 300) {
      setStatus("error");
      setMessage("검색어는 300자까지 입력할 수 있습니다.");
      return;
    }

    setStatus("loading");
    setMessage("");
    setFilterError("");
    setBreedRecommendationResult(null);

    try {
      const response = await searchAnimalsByText({
        text: trimmed,
        use_llm: useLlm,
      });
      applySearchResponse(response, "chat");
    } catch (error) {
      handleSearchError(error, "chat");
    }
  }

  async function runFilterSearch(
    nextFilters: AnimalSearchFilter,
    closeDrawer = true,
  ) {
    const normalizedFilters: AnimalSearchFilter = {
      ...nextFilters,
      kind: nextFilters.kind ?? "개",
      colors: [],
    };

    setStatus("loading");
    setMessage("");
    setFilterError("");
    setBreedRecommendationResult(null);

    try {
      const response = await searchAnimalsByFilter(normalizedFilters);
      applySearchResponse(response, "filter");
      if (closeDrawer) focusFilterPanel();
    } catch (error) {
      handleSearchError(error, "filter");
    }
  }

  async function runBreedRecommend(
    kind: BreedRecommendationKind,
    text: string,
  ) {
    const trimmed = text.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("추천받고 싶은 생활 조건을 입력해주세요.");
      return;
    }
    if (trimmed.length > 500) {
      setStatus("error");
      setMessage("추천 문장은 500자까지 입력할 수 있습니다.");
      return;
    }

    setStatus("loading");
    setMessage("");
    setFilterError("");
    setResult(null);
    setBreedRecommendationResult(null);

    try {
      const response =
        kind === "dog"
          ? await recommendDogBreeds({
              include_debug: false,
              limit: 12,
              text: trimmed,
              use_llm: true,
            })
          : await recommendCatBreeds({
              include_debug: false,
              limit: 12,
              text: trimmed,
              use_llm: true,
            });
      const normalized = normalizeBreedRecommendationResponse(response);
      setBreedRecommendationResult({
        ...normalized,
        query: normalized.query || trimmed,
      });
      setActiveTab("all");
      setPage(1);
      setStatus(normalized.recommendations.length ? "success" : "empty");
    } catch (error) {
      handleSearchError(error, "recommend");
    }
  }

  function applySearchResponse(
    response: Parameters<typeof normalizeSearchResponse>[0],
    source: SearchMode,
  ) {
    const normalized = normalizeSearchResponse(response);
    setResult(normalized);
    setBreedRecommendationResult(null);
    if (source === "filter") {
      setFilters({
        ...normalized.filters,
        kind: normalized.filters.kind ?? "개",
      });
    }
    setActiveTab("all");
    setPage(1);
    setStatus(normalized.all.length ? "success" : "empty");
  }

  function handleSearchError(error: unknown, source: SearchMode) {
    if (error instanceof ApiError && error.status === 400) {
      if (source === "filter") {
        setStatus("kind-error");
        setMessage(error.message);
        focusFilterPanel();
      } else {
        setStatus("error");
        setMessage(error.message);
      }
      return;
    }
    setStatus("error");
    setMessage(
      error instanceof Error ? error.message : "검색 중 오류가 발생했습니다.",
    );
  }

  function removeFilter(key: FilterChipKey) {
    const next: ExtractedFilters = {
      ...filters,
      colors: filters.colors ?? [],
    };

    if (key === "colors") next.colors = [];
    else next[key] = null;

    setFilters({
      ...next,
      kind: next.kind ?? "개",
    });
    void runFilterSearch(toFilterRequest(next), false);
  }

  function focusFilterPanel() {
    filterRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function changeResultTab(tab: ResultTab) {
    setActiveTab(tab);
    setPage(1);
  }

  function changeSearchMode(nextMode: SearchMode) {
    if (nextMode === searchMode) return;
    setSearchMode(nextMode);
    setResult(null);
    setBreedRecommendationResult(null);
    setStatus("idle");
    setMessage("");
    setFilterError("");
    setActiveTab("all");
    setPage(1);
  }

  return (
    <>
      <div className="home-layout">
        <SideCarousel
          actionLabel="새 탭에서 보기"
          items={strayCards}
          onReachEnd={loadStrayRail}
          status={strayRail.status}
          title="따뜻하게 기다리는 친구"
        />

        <div className="main-column">
          <div
            className="search-mode-tabs"
            role="tablist"
            aria-label="검색 방식"
          >
            <button
              aria-selected={searchMode === "chat"}
              onClick={() => changeSearchMode("chat")}
              role="tab"
              type="button"
            >
              채팅으로 찾기
            </button>
            <button
              aria-selected={searchMode === "filter"}
              onClick={() => changeSearchMode("filter")}
              role="tab"
              type="button"
            >
              조건으로 찾기
            </button>
            <button
              aria-selected={searchMode === "recommend"}
              onClick={() => changeSearchMode("recommend")}
              role="tab"
              type="button"
            >
              AI 품종 추천
            </button>
          </div>

          {searchMode === "chat" ? (
            <SearchComposer
              disabled={status === "loading"}
              initialText={initialPrompt}
              onSearch={runTextSearch}
            />
          ) : searchMode === "filter" ? (
            <div className="top-filter-zone" ref={filterRef}>
              <FilterDrawer
                busy={status === "loading"}
                error={filterError}
                initialFilters={activeFilterRequest}
                key={`panel-${filterKey}`}
                onSubmit={runFilterSearch}
                variant="panel"
              />
            </div>
          ) : (
            <BreedRecommendComposer
              disabled={status === "loading"}
              onRecommend={runBreedRecommend}
            />
          )}

          {searchMode === "filter" ? (
            <ExtractedFilterChips
              filters={filters}
              onEdit={focusFilterPanel}
              onRemove={removeFilter}
            />
          ) : null}

          {result ? (
            <AnimalResultTabs
              active={activeTab}
              counts={counts}
              hidden={hideStickyUi}
              onChange={changeResultTab}
            />
          ) : null}

          <section className="results-region" aria-live="polite">
            {status === "idle" ? (
              <div className="state-card">
                {searchMode === "chat" ? (
                  <>
                    <h2>자연스럽게 말하면 조건을 찾아드릴게요</h2>
                    <p>
                      예시는 “경기도에서 말라뮤트 찾아줘”처럼 입력해도 됩니다.
                    </p>
                  </>
                ) : searchMode === "filter" ? (
                  <>
                    <h2>조건을 골라 바로 검색하세요</h2>
                    <p>필터 검색은 채팅 검색 결과와 별도로 관리됩니다.</p>
                  </>
                ) : (
                  <>
                    <h2>AI가 어울리는 품종을 골라드릴게요</h2>
                    <p>
                      주거 환경과 성향을 알려주면 도감처럼 이미지와 이름으로
                      추천합니다.
                    </p>
                  </>
                )}
              </div>
            ) : null}

            {status === "loading" ? (
              searchMode === "recommend" ? (
                <BreedRecommendationSkeleton />
              ) : (
                <ResultSkeleton />
              )
            ) : null}

            {status === "error" ? (
              <div className="state-card error">
                <h2>검색 실패</h2>
                <p>{message}</p>
                {searchMode === "filter" ? (
                  <button onClick={focusFilterPanel} type="button">
                    조건으로 다시 찾기
                  </button>
                ) : null}
              </div>
            ) : null}

            {status === "kind-error" ? (
              <div className="state-card warning">
                <h2>종을 선택해주세요</h2>
                <p>
                  {message ||
                    "개 또는 고양이 중 하나를 선택하면 다시 검색합니다."}
                </p>
                <div className="split-actions">
                  <button
                    onClick={() =>
                      void runFilterSearch({
                        ...activeFilterRequest,
                        kind: "개",
                      })
                    }
                    type="button"
                  >
                    개로 검색
                  </button>
                  <button
                    onClick={() =>
                      void runFilterSearch({
                        ...activeFilterRequest,
                        kind: "고양이",
                      })
                    }
                    type="button"
                  >
                    고양이로 검색
                  </button>
                </div>
              </div>
            ) : null}

            {status === "empty" ? (
              <div className="state-card">
                {searchMode === "recommend" ? (
                  <>
                    <h2>추천 결과가 없습니다</h2>
                    <p>조건을 조금 더 넓게 적어서 다시 추천받아보세요.</p>
                  </>
                ) : (
                  <>
                    <h2>조건에 맞는 결과가 없습니다</h2>
                    <p>지역이나 품종 조건을 줄여서 다시 찾아보세요.</p>
                    {searchMode === "filter" ? (
                      <button onClick={focusFilterPanel} type="button">
                        조건 수정
                      </button>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}

            {status === "success" ? (
              searchMode === "recommend" ? (
                <BreedRecommendationResults
                  result={breedRecommendationResult}
                />
              ) : (
                <>
                  {result?.breedInfo ? (
                    <BreedSummaryCard breedInfo={result.breedInfo} />
                  ) : null}

                  <div className="animal-grid">
                    {pagedAnimals.map((animal) => (
                      <AnimalCard
                        animal={animal}
                        key={`${animal.matchType}-${animal.id}`}
                        onOpen={setSelectedAnimal}
                        showSimilarity={!hideSimilarityForFilterResult}
                      />
                    ))}
                  </div>

                  {pageCount > 1 ? (
                    <div className="pagination" aria-label="검색 결과 페이지">
                      <button
                        disabled={page === 1}
                        onClick={() =>
                          setPage((current) => Math.max(current - 1, 1))
                        }
                        type="button"
                      >
                        이전
                      </button>
                      <span>
                        {page}/{pageCount} 페이지
                      </span>
                      <button
                        disabled={page === pageCount}
                        onClick={() =>
                          setPage((current) =>
                            Math.min(current + 1, pageCount),
                          )
                        }
                        type="button"
                      >
                        다음
                      </button>
                    </div>
                  ) : null}
                </>
              )
            ) : null}
          </section>
        </div>

        <SideCarousel
          actionLabel="도감 보기"
          items={breedCards}
          onReachEnd={loadBreedRail}
          status={breedRail.status}
          title="추천 품종"
        />
      </div>

      <AnimalDetailModal
        animal={selectedAnimal}
        onClose={() => setSelectedAnimal(null)}
      />
    </>
  );
}

function ResultSkeleton() {
  return (
    <div className="animal-grid">
      {[0, 1, 2].map((item) => (
        <div className="animal-card skeleton" key={item} />
      ))}
    </div>
  );
}

function BreedRecommendationSkeleton() {
  return (
    <div className="breed-grid breed-recommend-grid">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div className="breed-card skeleton" key={item} />
      ))}
    </div>
  );
}

function BreedRecommendationResults({
  result,
}: {
  result: NormalizedBreedRecommendationResult | null;
}) {
  if (!result) return null;

  return (
    <>
      <div className="breed-recommend-notice">
        이미지를 클릭하면, 세부 정보를 볼 수 있는 페이지로 이동합니다.
      </div>

      <div className="breed-grid breed-recommend-grid">
        {result.recommendations.map((breed) => (
          <BreedRecommendationCard breed={breed} key={breed.id} />
        ))}
      </div>
    </>
  );
}
