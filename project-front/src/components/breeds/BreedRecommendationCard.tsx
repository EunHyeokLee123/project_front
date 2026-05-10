import { useState } from "react";
import type { NormalizedBreedRecommendation } from "../../types/animals";

type BreedRecommendationCardProps = {
  breed: NormalizedBreedRecommendation;
};

function getDetailHref(route: string) {
  if (/^https?:\/\//.test(route)) return route;
  if (route.startsWith("#/")) return route;
  if (route.startsWith("/")) return `#${route}`;
  return `#/${route}`;
}

export function BreedRecommendationCard({
  breed,
}: BreedRecommendationCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const detailHref = getDetailHref(breed.detailRoute);
  const searchPrompt = encodeURIComponent(
    `${breed.displayName} 품종 유기동물 찾아줘`,
  );

  return (
    <article className="breed-card breed-recommend-card">
      <a
        className="breed-recommend-main"
        href={detailHref}
        rel="noreferrer"
        target="_blank"
      >
        {breed.imageUrl && !imageFailed ? (
          <img
            alt={breed.displayName}
            loading="lazy"
            onError={() => setImageFailed(true)}
            src={breed.imageUrl}
          />
        ) : (
          <span className="image-placeholder">No image</span>
        )}
        <span>
          <strong>{breed.displayName}</strong>
        </span>
      </a>

      <a className="breed-recommend-search" href={`#/?q=${searchPrompt}`}>
        해당 품종 유기동물 찾기
      </a>
    </article>
  );
}
