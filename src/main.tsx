import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './ErrorBoundary'
import { Shootout } from './Shootout'
import { ballStart, drawPitch, height, width } from './pitch'
import './styles.css'

function PitchPreview() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) throw new Error('Canvas 2D başlatılamadı.')
    drawPitch(context, ballStart, 144, null)
  }, [])
  return <canvas ref={canvas} width={width} height={height} className="pitch hero-art" aria-hidden="true" />
}

type Screen = 'home' | 'shootout'

function currentScreen(): Screen {
  return window.location.hash === '#sut' ? 'shootout' : 'home'
}

function App() {
  const [screen, setScreen] = useState<Screen>(currentScreen)
  useEffect(() => {
    const update = () => setScreen(currentScreen())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  function navigate(next: Screen) {
    if (next !== screen) window.location.hash = next === 'home' ? 'ana-ekran' : 'sut'
  }

  return (
    <div className="shell">
      <main className="content flex flex-1 flex-col">
        {screen === 'home' ? (
          <>
            <header className="brand">
              <span className="brand-kicker">RETRO FUTBOL</span>
              <h1>NSS <span>FUTBOL</span></h1>
            </header>
            <section className="home-card" aria-label="Hızlı Maç">
              <div className="hero-window"><PitchPreview /></div>
              <div className="p-4">
                <button className="primary w-full" onClick={() => navigate('shootout')}>Hızlı Maç / Şut Denemesi</button>
                <p className="hint">Kaleyi hedefle, dokun veya kaydır.</p>
              </div>
            </section>
            <div className="career-list grid gap-2">
              <div><span>Menajerlik</span><small>Yakında</small></div>
              <div><span>Futbolcu Kariyeri</span><small>Yakında</small></div>
            </div>
          </>
        ) : <Shootout onBack={() => navigate('home')} />}
      </main>
      <nav className="bottom-nav grid grid-cols-2 gap-2" aria-label="Alt menü">
        <button aria-current={screen === 'home' ? 'page' : undefined} onClick={() => navigate('home')}>Ana Ekran</button>
        <button aria-current={screen === 'shootout' ? 'page' : undefined} onClick={() => navigate('shootout')}>Şut Denemesi</button>
      </nav>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary><App /></ErrorBoundary>,
)
