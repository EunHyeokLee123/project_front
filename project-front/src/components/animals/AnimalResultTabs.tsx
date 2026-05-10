export type ResultTab = 'all' | 'direct' | 'model'

type AnimalResultTabsProps = {
  active: ResultTab
  counts: Record<ResultTab, number>
  hidden: boolean
  onChange: (tab: ResultTab) => void
}

const tabs: { key: ResultTab; label: string }[] = [
  { key: 'all', label: '전체 추천' },
  { key: 'direct', label: '정확 매칭' },
  { key: 'model', label: 'AI 유사 매칭' },
]

export function AnimalResultTabs({
  active,
  counts,
  hidden,
  onChange,
}: AnimalResultTabsProps) {
  return (
    <div
      className={`result-tabs${hidden ? ' is-hidden' : ''}`}
      role="tablist"
      aria-label="검색 결과 보기"
    >
      {tabs.map((tab) => (
        <button
          aria-selected={active === tab.key}
          key={tab.key}
          onClick={() => onChange(tab.key)}
          role="tab"
          type="button"
        >
          <span>{tab.label}</span>
          <strong>{counts[tab.key]}</strong>
        </button>
      ))}
    </div>
  )
}
