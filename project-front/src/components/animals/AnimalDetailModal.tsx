import { useEffect } from "react";
import type { NormalizedAnimal } from "../../types/animals";

type AnimalDetailModalProps = {
  animal: NormalizedAnimal | null;
  onClose: () => void;
};

export function AnimalDetailModal({ animal, onClose }: AnimalDetailModalProps) {
  useEffect(() => {
    if (!animal) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [animal, onClose]);

  if (!animal) return null;

  const factRows = [
    ["품종", animal.breedLabel],
    ["종", animal.kind],
    ["상태", getRawString(animal.raw.process_state)],
    ["색상", getRawString(animal.raw.color_cd)],
    ["나이", animal.age],
    ["성별", animal.sex],
    ["중성화", getRawString(animal.raw.neuter_yn)],
    ["무게", animal.weight],
    ["발견 장소", animal.happenPlace],
    ["발견일", getRawString(animal.raw.happen_dt)],
    ["보호소", animal.careName],
    ["연락처", animal.careTel],
    ["주소", animal.location],
    ["공고 번호", animal.noticeNo],
    ["공고 시작일", getRawString(animal.raw.notice_sdt)],
    ["공고 종료일", getRawString(animal.raw.notice_edt)],
    ["특징", getRawString(animal.raw.special_mark)],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  return (
    <div className="modal-backdrop" role="presentation">
      <section
        aria-label={`${animal.breedLabel ?? animal.id} 상세 정보`}
        aria-modal="true"
        className="detail-modal"
        role="dialog"
      >
        <button
          aria-label="상세 모달 닫기"
          className="close-button"
          onClick={onClose}
          type="button"
        >
          x
        </button>

        <div className="modal-media">
          {animal.imageUrl ? (
            <img
              alt={animal.breedLabel ?? "유기동물 이미지"}
              src={animal.imageUrl}
            />
          ) : (
            <span className="image-placeholder">No image</span>
          )}
        </div>

        <div className="modal-content">
          <div className="section-heading">
            {/* <p>{animal.id}</p> */}
            <h2>{animal.breedLabel ?? animal.kind ?? "상세 정보"}</h2>
          </div>

          <div className="tag-row">
            {animal.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <dl className="fact-table">
            {factRows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="adoption-checklist">
            <h3>입양 전 체크리스트</h3>
            <ul>
              <li>거주지와 생활 패턴에 맞는 활동량인지 확인</li>
              <li>보호소 방문 전 공고 상태와 연락처 확인</li>
              <li>가족 구성원 알레르기와 돌봄 시간을 함께 점검</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function getRawString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  const text = String(value).trim();
  return text || undefined;
}
