import type { SearchBreedInfo } from "../../types/animals";

type BreedSummaryCardProps = {
  breedInfo: SearchBreedInfo;
};

export function BreedSummaryCard({ breedInfo }: BreedSummaryCardProps) {
  const summary = breedInfo.summary;
  if (!summary?.title && !summary?.description) return null;

  const detailHref = getDetailHref(breedInfo);
  const buttonLabel =
    breedInfo.detail_button?.label ??
    (summary.title ? `${summary.title} 상세정보 보기` : "품종 상세정보 보기");

  return (
    <section className="breed-summary-card" aria-label="품종 주요 정보">
      <div>
        <p>품종 주요 사항</p>
        <h2>
          {summary.title ?? breedInfo.requested_breed_name ?? "품종 정보"}
        </h2>
        {summary.description ? <span>{summary.description}</span> : null}
      </div>

      {summary.highlights?.length ? (
        <ul>
          {summary.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      ) : null}

      {detailHref ? (
        <a href={detailHref} rel="noreferrer" target="_blank">
          {buttonLabel}
        </a>
      ) : null}
    </section>
  );
}

function getDetailHref(breedInfo: SearchBreedInfo): string | undefined {
  const route = breedInfo.detail_button?.route ?? breedInfo.detail_route;
  if (route) return route.startsWith("#") ? route : `#${route}`;

  const kind = breedInfo.detail_button?.kind ?? breedInfo.detail_kind;
  const breedName =
    breedInfo.detail_button?.breed_name ?? breedInfo.mapped_breed;

  if (!kind || !breedName) return undefined;
  return `#/breeds/${kind}/${encodeURIComponent(breedName)}`;
}
