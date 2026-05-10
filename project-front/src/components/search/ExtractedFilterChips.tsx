import type { ExtractedFilters } from "../../types/animals";
import { getBreedDisplayName } from "../../utils/species";

export type FilterChipKey = "sido" | "kind" | "breed" | "colors";

type ExtractedFilterChipsProps = {
  filters: ExtractedFilters;
  onEdit: () => void;
  onRemove: (key: FilterChipKey) => void;
};

export function ExtractedFilterChips({
  filters,
  onEdit,
  onRemove,
}: ExtractedFilterChipsProps) {
  const chips = [
    filters.sido
      ? { key: "sido" as const, label: `지역 ${filters.sido}` }
      : null,
    filters.kind ? { key: "kind" as const, label: `종 ${filters.kind}` } : null,
    filters.breed
      ? {
          key: "breed" as const,
          label: `품종 ${getBreedDisplayName(filters.breed)}`,
        }
      : null,
    filters.colors.length
      ? { key: "colors" as const, label: `색상 ${filters.colors.join(", ")}` }
      : null,
  ].filter((chip): chip is { key: FilterChipKey; label: string } =>
    Boolean(chip),
  );

  if (!chips.length && !filters.source) return null;

  return (
    <section className="filter-chips" aria-label="검색 조건">
      <div className="chip-row">
        {chips.map((chip) => (
          <span className="filter-chip" key={chip.key}>
            {chip.label}
            <button
              aria-label={`${chip.label} 제거`}
              onClick={() => onRemove(chip.key)}
              type="button"
            >
              ×
            </button>
          </span>
        ))}
        {/* {filters.source ? (
          <span className="source-chip">source {filters.source}</span>
        ) : null} */}
      </div>
      <button className="text-action" onClick={onEdit} type="button">
        조건 수정
      </button>
    </section>
  );
}
