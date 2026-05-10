import { useEffect, useState } from "react";
import { getBreedDetail } from "../api/breeds";
import type { BreedKind, NormalizedBreedDetail } from "../types/breeds";
import { normalizeBreedDetail } from "../utils/normalizeBreeds";

type BreedDetailPageProps = {
  breedName: string;
  kind: BreedKind;
};

type DetailStatus = "loading" | "success" | "error";

function getHashParam(name: string) {
  const queryString = window.location.hash.split("?")[1] ?? "";
  return new URLSearchParams(queryString).get(name);
}

export function BreedDetailPage({ breedName, kind }: BreedDetailPageProps) {
  const [status, setStatus] = useState<DetailStatus>("loading");
  const [detail, setDetail] = useState<NormalizedBreedDetail | null>(null);
  const [error, setError] = useState("");

  const from = getHashParam("from");
  const backHref = from ? decodeURIComponent(from) : "#/breeds";

  useEffect(() => {
    let ignore = false;

    getBreedDetail(kind, breedName)
      .then((response) => {
        if (!ignore) {
          setDetail(normalizeBreedDetail(response, kind));
          setStatus("success");
        }
      })
      .catch((caught) => {
        if (!ignore) {
          setError(caught instanceof Error ? caught.message : "품종 상세 오류");
          setStatus("error");
        }
      });

    return () => {
      ignore = true;
    };
  }, [breedName, kind]);

  const displayBreedName = detail?.displayName ?? breedName;
  const searchPrompt = encodeURIComponent(
    `${displayBreedName} 품종 유기동물 찾아줘`,
  );

  if (status === "loading") {
    return (
      <div className="breed-detail-page">
        <div className="detail-hero skeleton" />
      </div>
    );
  }

  if (status === "error" || !detail) {
    return (
      <div className="breed-detail-page">
        <div className="state-card error">
          <h2>품종 정보를 불러오지 못했습니다</h2>
          <p>{error}</p>
          <a href={backHref}>목록으로 돌아가기</a>
        </div>
      </div>
    );
  }

  return (
    <div className="breed-detail-page">
      <a className="breed-back-link text-action" href={backHref}>
        목록으로
      </a>

      <div className="breed-detail-layout">
        <section className="breed-detail-left" aria-label="품종 이미지와 검색">
          <div className="breed-detail-title">
            <p>{detail.kind === "dog" ? "강아지" : "고양이"}</p>
            <h1>{detail.displayName}</h1>
          </div>

          <div className="breed-detail-image">
            {detail.imageUrl ? (
              <img alt={detail.displayName} src={detail.imageUrl} />
            ) : (
              <span className="image-placeholder">No image</span>
            )}
          </div>

          <aside className="cta-panel breed-detail-cta">
            <h2>같은 품종 유기동물 찾기</h2>
            <p>
              {detail.displayName}와 비슷한 조건의 보호동물을 검색 화면에서
              이어서 볼 수 있습니다.
            </p>
            <a href={`#/?q=${searchPrompt}`}>품종명으로 검색</a>
          </aside>
        </section>

        <section className="fact-panel breed-detail-facts">
          <h2>상세 정보</h2>
          {detail.facts.length ? (
            <dl className="fact-table">
              {detail.facts.map((fact) => (
                <div key={fact.key}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="state-note">표시할 상세 항목이 없습니다.</p>
          )}
        </section>
      </div>
    </div>
  );
}
