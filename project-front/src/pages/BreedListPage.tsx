import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getDetailBanner, getBreeds, searchBreed } from "../api/breeds";
import {
  BannerRail,
  type BannerCardItem,
} from "../components/banners/BannerRail";
import { BreedCard } from "../components/breeds/BreedCard";
import { BREED_KIND_OPTIONS } from "../data/constants";
import type {
  BreedKind,
  NormalizedBreedItem,
  NormalizedBreedList,
} from "../types/breeds";
import {
  normalizeBreedBanners,
  normalizeBreedDetail,
  normalizeBreedList,
} from "../utils/normalizeBreeds";
import {
  getBreedSearchCandidates,
  type BreedSearchCandidate,
} from "../utils/breedAutocomplete";

type ListStatus = "idle" | "loading" | "success" | "error";

const emptyList: NormalizedBreedList = {
  items: [],
  page: 1,
  totalPages: 1,
  totalItems: 0,
  hasNext: false,
  hasPrev: false,
};

function getInitialListState(): { kind: BreedKind; page: number } {
  const queryString = window.location.hash.split("?")[1] ?? "";
  const params = new URLSearchParams(queryString);

  const initialKind = params.get("kind");
  const initialPage = Number(params.get("page"));

  return {
    kind: initialKind === "cat" ? "cat" : "dog",
    page: Number.isFinite(initialPage) && initialPage > 0 ? initialPage : 1,
  };
}

export function BreedListPage() {
  const [status, setStatus] = useState<ListStatus>("loading");
  const [list, setList] = useState<NormalizedBreedList>(emptyList);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [error, setError] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [bannerItems, setBannerItems] = useState<NormalizedBreedItem[]>([]);
  const [bannerStatus, setBannerStatus] = useState<ListStatus>("loading");

  const initialListState = getInitialListState();

  const [kind, setKind] = useState<BreedKind>(initialListState.kind);
  const [page, setPage] = useState(initialListState.page);

  useEffect(() => {
    const nextHash = `#/breeds?kind=${kind}&page=${page}`;

    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, [kind, page]);

  useEffect(() => {
    let ignore = false;

    getBreeds(kind, page)
      .then((response) => {
        if (!ignore) {
          setList(normalizeBreedList(response, kind));
          setStatus("success");
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setError(caught instanceof Error ? caught.message : "품종 목록 오류");
          setList(emptyList);
          setStatus("error");
        }
      });

    return () => {
      ignore = true;
    };
  }, [kind, page]);

  useEffect(() => {
    let ignore = false;
    getDetailBanner()
      .then((response) => {
        if (!ignore) {
          setBannerItems(normalizeBreedBanners(response));
          setBannerStatus("success");
        }
      })
      .catch(() => {
        if (!ignore) setBannerStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const text = query.trim();
    if (!text) return;

    const timer = window.setTimeout(() => {
      setDebouncedQuery(text);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [query]);

  const suggestions = useMemo(
    () => getBreedSearchCandidates(kind, debouncedQuery),
    [debouncedQuery, kind],
  );

  const highConfidenceSuggestion = useMemo(
    () => suggestions.find((suggestion) => suggestion.score >= 80),
    [suggestions],
  );
  const isSuggesting = Boolean(query.trim()) && query.trim() !== debouncedQuery;

  const bannerCards = useMemo<BannerCardItem[]>(
    () =>
      bannerItems.map((breed) => ({
        badge: breed.kind === "dog" ? "강아지" : "고양이",
        href: `#/breeds/${breed.kind}/${encodeURIComponent(
          breed.name,
        )}?from=${encodeURIComponent(`#/breeds?kind=${kind}&page=${page}`)}`,
        id: `breed-banner-${breed.id}`,
        imageUrl: breed.imageUrl,
        title: breed.displayName,
      })),
    [bannerItems, kind, page],
  );

  function openBreed(breed: NormalizedBreedItem) {
    const from = encodeURIComponent(`#/breeds?kind=${kind}&page=${page}`);

    window.location.assign(
      `#/breeds/${breed.kind}/${encodeURIComponent(breed.name)}?from=${from}`,
    );
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;

    const searchName = highConfidenceSuggestion?.name ?? text;
    await executeBreedSearch(searchName);
  }

  async function executeBreedSearch(breedName: string) {
    setError("");
    setSuggestionsOpen(false);
    try {
      const response = await searchBreed(kind, breedName);
      const detail = normalizeBreedDetail(response, kind);
      window.location.assign(
        `#/breeds/${detail.kind}/${encodeURIComponent(detail.mappedBreed)}`,
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "해당 품종을 찾을 수 없습니다.",
      );
    }
  }

  function selectSuggestion(candidate: BreedSearchCandidate) {
    setQuery(candidate.label);
    void executeBreedSearch(candidate.name);
  }

  function changeKind(nextKind: BreedKind) {
    setStatus("loading");
    setError("");
    setQuery("");
    setDebouncedQuery("");
    setSuggestionsOpen(false);
    setKind(nextKind);
    setPage(1);
  }

  function changePage(nextPage: number) {
    setStatus("loading");
    setError("");
    setPage(nextPage);
  }

  return (
    <div className="breed-page" data-kind={kind}>
      <section className="breed-toolbar">
        <div className="section-heading">
          <p>품종 도감</p>
          <h1>강아지와 고양이 품종 정보</h1>
        </div>

        <div className="segmented wide">
          {BREED_KIND_OPTIONS.map((option) => (
            <button
              aria-pressed={kind === option}
              key={option}
              onClick={() => changeKind(option)}
              type="button"
            >
              {option === "dog" ? "강아지" : "고양이"}
            </button>
          ))}
        </div>

        <form className="breed-search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="breed-search-input">
            품종명 검색
          </label>
          <div className="breed-search-field">
            <input
              aria-autocomplete="list"
              aria-controls="breed-search-suggestions"
              aria-expanded={suggestionsOpen && suggestions.length > 0}
              id="breed-search-input"
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                if (!value.trim()) setDebouncedQuery("");
                setSuggestionsOpen(true);
              }}
              onFocus={() => setSuggestionsOpen(true)}
              placeholder="품종명 검색"
              value={query}
            />
            {suggestionsOpen && query.trim() ? (
              <div
                className="breed-suggestions"
                id="breed-search-suggestions"
                role="listbox"
              >
                {isSuggesting ? (
                  <p>후보를 찾는 중입니다.</p>
                ) : suggestions.length ? (
                  suggestions.map((candidate) => (
                    <button
                      key={`${candidate.kind}-${candidate.name}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectSuggestion(candidate)}
                      role="option"
                      type="button"
                    >
                      <strong>{candidate.label}</strong>
                      <span>
                        {candidate.kind === "dog" ? "강아지" : "고양이"}
                      </span>
                    </button>
                  ))
                ) : (
                  <p>비슷한 품종을 찾지 못했습니다.</p>
                )}
              </div>
            ) : null}
          </div>
          <button type="submit">검색</button>
        </form>
      </section>

      {error ? <p className="inline-error">{error}</p> : null}

      {status === "loading" ? (
        <div className="breed-grid">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div className="breed-card skeleton" key={item} />
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <div className="state-card error">
          <h2>품종 목록을 불러오지 못했습니다</h2>
          <p>{error}</p>
        </div>
      ) : null}

      {status === "success" ? (
        <>
          <div className="list-meta">
            <span>{list.totalItems}개 품종</span>
            <span>
              {list.page} / {list.totalPages}
            </span>
          </div>

          <div className="breed-grid">
            {list.items.map((breed) => (
              <BreedCard breed={breed} key={breed.id} onOpen={openBreed} />
            ))}
          </div>

          <div className="pagination">
            <button
              disabled={!list.hasPrev}
              onClick={() => changePage(Math.max(1, page - 1))}
              type="button"
            >
              이전
            </button>
            <span>{list.page}</span>
            <button
              disabled={!list.hasNext}
              onClick={() => changePage(page + 1)}
              type="button"
            >
              다음
            </button>
          </div>
        </>
      ) : null}

      <BannerRail
        items={bannerCards}
        status={bannerStatus}
        title="함께 볼 품종"
      />
    </div>
  );
}
