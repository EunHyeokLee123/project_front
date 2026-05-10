import { useState, type FormEvent } from "react";
import type { BreedRecommendationKind } from "../../types/animals";

type BreedRecommendComposerProps = {
  disabled?: boolean;
  onRecommend: (kind: BreedRecommendationKind, text: string) => void;
};

const RECOMMEND_PROMPTS: Record<BreedRecommendationKind, string[]> = {
  dog: [
    "아파트에서 키우기 좋은 조용한 소형 강아지 추천해줘",
    "털 빠짐이 적고 초보자가 키우기 좋은 강아지 추천해줘",
    "아이와 잘 지내고 산책을 좋아하는 강아지 추천해줘",
  ],
  cat: [
    "털이 짧고 아이와 잘 지내는 고양이 추천해줘",
    "혼자 있는 시간이 길어도 괜찮은 고양이 추천해줘",
    "차분하고 사람을 좋아하는 고양이 추천해줘",
  ],
};

export function BreedRecommendComposer({
  disabled = false,
  onRecommend,
}: BreedRecommendComposerProps) {
  const [kind, setKind] = useState<BreedRecommendationKind>("dog");
  const [text, setText] = useState(RECOMMEND_PROMPTS.dog[0]);

  function changeKind(nextKind: BreedRecommendationKind) {
    setKind(nextKind);
    setText(RECOMMEND_PROMPTS[nextKind][0]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onRecommend(kind, text);
  }

  return (
    <section
      className="composer breed-recommend-composer"
      aria-labelledby="breed-recommend-title"
    >
      <div className="section-heading">
        <p>AI 품종 추천</p>
        <h1 id="breed-recommend-title">
          생활 방식에 맞는 품종을 추천받아보세요
        </h1>
      </div>

      <p className="composer-guide">
        원하는 성격, 활동량, 털 관리, 주거 환경을 문장으로 적으면 어울리는
        품종을 이미지와 함께 보여드립니다.
      </p>

      <div className="segmented wide recommend-kind-tabs">
        <button
          aria-pressed={kind === "dog"}
          disabled={disabled}
          onClick={() => changeKind("dog")}
          type="button"
        >
          강아지
        </button>
        <button
          aria-pressed={kind === "cat"}
          disabled={disabled}
          onClick={() => changeKind("cat")}
          type="button"
        >
          고양이
        </button>
      </div>

      <form className="composer-form breed-recommend-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="breed-recommend-text">
          품종 추천 요청
        </label>
        <input
          disabled={disabled}
          id="breed-recommend-text"
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
          placeholder={RECOMMEND_PROMPTS[kind][0]}
          value={text}
        />
        <button disabled={disabled} type="submit">
          추천
        </button>
      </form>

      <div className="prompt-chips" aria-label="품종 추천 예시">
        {RECOMMEND_PROMPTS[kind].map((prompt) => (
          <button
            disabled={disabled}
            key={prompt}
            onClick={() => setText(prompt)}
            type="button"
          >
            {prompt}
          </button>
        ))}
      </div>
    </section>
  );
}
