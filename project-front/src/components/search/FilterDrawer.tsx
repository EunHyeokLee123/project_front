import { useMemo, useState, type FormEvent } from "react";
import { SEARCH_KIND_OPTIONS, SIDO_OPTIONS } from "../../data/constants";
import type { AnimalSearchFilter, SearchKind, Sido } from "../../types/animals";
import { getBreedSuggestions } from "../../utils/species";

type FilterDrawerProps = {
  busy?: boolean;
  error?: string;
  initialFilters: AnimalSearchFilter;
  open?: boolean;
  variant: "panel" | "drawer";
  onClose?: () => void;
  onSubmit: (filters: AnimalSearchFilter) => void;
};

const emptyFilters: AnimalSearchFilter = {
  sido: null,
  kind: "개",
  breed: null,
  colors: [],
};

export function FilterDrawer({
  busy = false,
  error,
  initialFilters,
  open = false,
  variant,
  onClose,
  onSubmit,
}: FilterDrawerProps) {
  const [draft, setDraft] = useState<AnimalSearchFilter>({
    ...emptyFilters,
    ...initialFilters,
    kind: initialFilters.kind ?? "개",
    colors: [],
  });
  const [breedListOpen, setBreedListOpen] = useState(false);

  const breedOptions = useMemo(
    () => getBreedSuggestions(draft.kind),
    [draft.kind],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      ...draft,
      kind: draft.kind ?? "개",
      breed: normalizeBreedDraft(draft.breed),
      colors: [],
    });
  }

  function setKind(kind: SearchKind) {
    setDraft((current) => ({
      ...current,
      kind,
      breed: null,
      colors: [],
    }));
    setBreedListOpen(false);
  }

  function selectBreed(value: string | null) {
    setDraft((current) => ({
      ...current,
      breed: value,
    }));
    setBreedListOpen(false);
  }

  if (variant === "drawer" && !open) return null;

  return (
    <aside className={`filter-shell ${variant}`} aria-label="상세 필터">
      {variant === "drawer" ? (
        <button
          aria-label="필터 닫기"
          className="close-button"
          onClick={onClose}
          type="button"
        >
          x
        </button>
      ) : null}

      <form className="filter-panel" onSubmit={submit}>
        <div className="panel-title">
          <p>필터로 찾기</p>
          <h2>필터로 아이들을 빠르게 추천받기</h2>
        </div>

        <fieldset>
          <legend>종</legend>
          <div className="segmented">
            {SEARCH_KIND_OPTIONS.map((kind) => (
              <button
                aria-pressed={draft.kind === kind}
                key={kind}
                onClick={() => setKind(kind)}
                type="button"
              >
                {kind}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>지역</span>
          <select
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                sido: (event.target.value || null) as Sido | null,
              }))
            }
            value={draft.sido ?? ""}
          >
            <option value="">전체 지역</option>
            {SIDO_OPTIONS.map((sido) => (
              <option key={sido} value={sido}>
                {sido}
              </option>
            ))}
          </select>
        </label>

        <div className="field">
          <span>품종</span>
          <div className="breed-picker">
            <button
              aria-expanded={breedListOpen}
              className="breed-picker-trigger"
              onClick={() => setBreedListOpen((current) => !current)}
              type="button"
            >
              {getBreedLabel(draft.breed, breedOptions)}
            </button>

            {breedListOpen ? (
              <div className="breed-option-list" role="listbox">
                <button
                  aria-selected={!draft.breed}
                  onClick={() => selectBreed(null)}
                  role="option"
                  type="button"
                >
                  전체 품종
                </button>
                {breedOptions.map((breed) => (
                  <button
                    aria-selected={getBreedValue(draft.breed) === breed.value}
                    key={breed.value}
                    onClick={() => selectBreed(breed.value)}
                    role="option"
                    type="button"
                  >
                    {breed.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {error ? <p className="inline-error">{error}</p> : null}

        <button className="full-width" disabled={busy} type="submit">
          필터로 검색
        </button>
      </form>
    </aside>
  );
}

function normalizeBreedDraft(
  value: string | string[] | null | undefined,
): string | string[] | null {
  if (Array.isArray(value)) return value.filter(Boolean);
  const text = value?.trim();
  return text || null;
}

function getBreedValue(value: string | string[] | null | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function getBreedLabel(
  value: string | string[] | null | undefined,
  options: { label: string; value: string }[],
): string {
  const selectedValue = getBreedValue(value);
  if (!selectedValue) return "전체 품종";
  return (
    options.find((option) => option.value === selectedValue)?.label ??
    selectedValue
  );
}
