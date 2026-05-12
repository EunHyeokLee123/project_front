import { useState } from "react";
import type { NormalizedAnimal } from "../../types/animals";

type AnimalCardProps = {
  animal: NormalizedAnimal;
  onOpen: (animal: NormalizedAnimal) => void;
  showSimilarity?: boolean;
};

export function AnimalCard({
  animal,
  onOpen,
  showSimilarity = true,
}: AnimalCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const title = animal.breedLabel ?? animal.kind ?? "품종 정보 없음";
  const similarityScore = (() => {
    const value = animal.scores.total;

    if (typeof value !== "number" || Number.isNaN(value)) return undefined;
    if (value >= 0 && value <= 1) return `${Math.round(value * 100)}%`;
    if (value > 1 && value <= 100) return `${Math.round(value)}%`;
    return `${Math.round(Math.min(Math.max(value, 0), 100))}%`;
  })();

  return (
    <article className="animal-card">
      <button
        className="image-button"
        onClick={() => onOpen(animal)}
        type="button"
      >
        {animal.imageUrl && !imageFailed ? (
          <img
            alt={title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            src={animal.imageUrl}
          />
        ) : (
          <span className="image-placeholder">No image</span>
        )}
      </button>

      <div className="card-body">
        <div className="card-title-row">
          <div>
            <p>{animal.careName ?? animal.location ?? "보호 정보 확인"}</p>
            <h3>{title}</h3>
          </div>
        </div>

        <dl className="compact-facts">
          {animal.location ? (
            <>
              <dt>지역</dt>
              <dd>{animal.location}</dd>
            </>
          ) : null}
          {animal.careName ? (
            <>
              <dt>보호소</dt>
              <dd>{animal.careName}</dd>
            </>
          ) : null}
          {animal.age ? (
            <>
              <dt>나이</dt>
              <dd>{animal.age}</dd>
            </>
          ) : null}
        </dl>

        {showSimilarity && similarityScore ? (
          <div className="score-row" aria-label="AI 유사도 점수">
            <span>유사도 {similarityScore}</span>
          </div>
        ) : null}

        <div className="card-actions">
          {/* <button onClick={() => onOpen(animal)} type="button">
            자세히 보기
          </button> */}
          <button
            onClick={() =>
              window.open(
                `https://nyangmong.com/stray/detail/${animal.id}`,
                "_blank",
                "noopener,noreferrer",
              )
            }
            type="button"
          >
            자세히 보기
          </button>
          {animal.noticeUrl ? (
            <a href={animal.noticeUrl} rel="noreferrer" target="_blank">
              공고 링크
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
