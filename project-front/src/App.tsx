import { useEffect, useRef, useState } from 'react'
import './App.css'
import { TopNav } from './components/layout/TopNav'
import { BreedDetailPage } from './pages/BreedDetailPage'
import { BreedListPage } from './pages/BreedListPage'
import { HomeSearchPage } from './pages/HomeSearchPage'
import type { BreedKind } from './types/breeds'

type Route =
  | { name: 'home'; prompt: string }
  | { name: 'breeds' }
  | { name: 'breed-detail'; kind: BreedKind; breedName: string }

function parseRoute(): Route {
  const hash = window.location.hash.replace(/^#/, '') || '/'
  const [path, query = ''] = hash.split('?')
  const parts = path.split('/').filter(Boolean)

  if (
    parts[0] === 'breeds' &&
    (parts[1] === 'dog' || parts[1] === 'cat') &&
    parts[2]
  ) {
    return {
      name: 'breed-detail',
      kind: parts[1],
      breedName: decodeURIComponent(parts.slice(2).join('/')),
    }
  }

  if (parts[0] === 'breeds') {
    return { name: 'breeds' }
  }

  return {
    name: 'home',
    prompt: new URLSearchParams(query).get('q') ?? '',
  }
}

function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute())
  const [headerHidden, setHeaderHidden] = useState(false)
  const lastScrollYRef = useRef(0)
  const hideStartYRef = useRef(130)

  useEffect(() => {
    function handleRouteChange() {
      setRoute(parseRoute())
    }
    window.addEventListener('hashchange', handleRouteChange)
    return () => window.removeEventListener('hashchange', handleRouteChange)
  }, [])

  useEffect(() => {
    lastScrollYRef.current = window.scrollY

    function handleScroll() {
      const currentY = window.scrollY
      const delta = currentY - lastScrollYRef.current

      // Keep header visible near top and ignore tiny scroll jitters.
      if (currentY <= 16) {
        setHeaderHidden(false)
      } else if (delta > 8 && currentY >= hideStartYRef.current) {
        setHeaderHidden(true)
      } else if (delta < -8) {
        setHeaderHidden(false)
      }

      lastScrollYRef.current = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const active = route.name === 'home' ? 'home' : 'breeds'

  return (
    <div className="app-shell">
      <TopNav active={active} hidden={headerHidden} />
      <main>
        {route.name === 'home' ? (
          <HomeSearchPage
            hideStickyUi={headerHidden}
            initialPrompt={route.prompt}
            key={route.prompt}
          />
        ) : null}
        {route.name === 'breeds' ? <BreedListPage /> : null}
        {route.name === 'breed-detail' ? (
          <BreedDetailPage
            breedName={route.breedName}
            key={`${route.kind}-${route.breedName}`}
            kind={route.kind}
          />
        ) : null}
      </main>
    </div>
  )
}

export default App
