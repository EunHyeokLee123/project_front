import { useState, type FormEvent } from "react";
import { SUGGESTED_PROMPTS } from "../../data/constants";

type SearchComposerProps = {
  disabled?: boolean;
  initialText?: string;
  onSearch: (text: string, useLlm: boolean) => void;
};

export function SearchComposer({
  disabled = false,
  initialText = "",
  onSearch,
}: SearchComposerProps) {
  const [text, setText] = useState(initialText);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(text, true);
  }

  return (
    <section className="composer" aria-labelledby="composer-title">
      <div className="section-heading">
        <p>지역, 품종, 색상으로 추천 받기</p>
        <h1 id="composer-title">새로운 가족을 찾는 아이들을 추천해드립니다</h1>
      </div>

      <p className="composer-guide">
        검색어는 자연스럽게 문장으로 입력해도 찾기 쉽습니다. 예: 서울에 사는
        하얀 말티즈를 찾아줘
      </p>

      <form className="composer-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="search-text">
          검색 문장
        </label>
        <input
          disabled={disabled}
          id="search-text"
          maxLength={300}
          onChange={(event) => setText(event.target.value)}
          placeholder="서울에 사는 하얀 말티즈를 찾아줘"
          value={text}
        />
        <button disabled={disabled} type="submit">
          검색
        </button>
      </form>

      <div className="prompt-chips" aria-label="추천 검색어">
        {SUGGESTED_PROMPTS.map((prompt) => (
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
