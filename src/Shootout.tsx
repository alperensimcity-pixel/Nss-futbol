import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ballStart, drawPitch, goal, height, keeperAt, keeperY, width, type Point } from './pitch'

type Flight = { target: Point; start: number; duration: number }
type Gesture = { id: number; start: Point }
const ready = 'Dokun veya kaleye doğru kaydır.'
const interpolate = (from: number, to: number, progress: number) => from + (to - from) * progress

export function Shootout({ onBack }: { onBack: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const flight = useRef<Flight | null>(null)
  const gesture = useRef<Gesture | null>(null)
  const aim = useRef<Point | null>(null)
  const restUntil = useRef(0)
  const [goals, setGoals] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [status, setStatus] = useState(ready)
  const [busy, setBusy] = useState(false)
  const [renderError, setRenderError] = useState<Error | null>(null)

  useEffect(() => {
    const canvasContext = canvas.current?.getContext('2d')
    if (!canvasContext) throw new Error('Canvas 2D başlatılamadı.')
    const context = canvasContext

    let frame = 0
    let restingBall = ballStart
    function render(now: number) {
      const keeper = keeperAt(now / 1000)
      const shot = flight.current
      let ball = restingBall
      if (shot) {
        const keeperProgress = (ballStart.y - keeperY) / (ballStart.y - shot.target.y)
        const elapsed = now - shot.start
        const progress = Math.min(1, elapsed / shot.duration)
        const keeperX = interpolate(ballStart.x, shot.target.x, keeperProgress)
        const contactTime = shot.start + shot.duration * keeperProgress
        const saved = progress >= keeperProgress && Math.abs(keeperX - keeperAt(contactTime / 1000)) <= 13
        const travelled = saved ? keeperProgress : progress
        ball = {
          x: interpolate(ballStart.x, shot.target.x, travelled),
          y: interpolate(ballStart.y, shot.target.y, travelled),
        }
        if (saved || progress === 1) {
          const scored = !saved && shot.target.x > goal.left + 4 && shot.target.x < goal.right - 4
          flight.current = null
          restingBall = ball
          restUntil.current = now + 850
          if (scored) setGoals(value => value + 1)
          setStatus(saved ? 'Kaleci kurtardı!' : scored ? 'Gol!' : 'Top dışarıda!')
        }
      } else if (restUntil.current && now >= restUntil.current) {
        restUntil.current = 0
        restingBall = ballStart
        ball = ballStart
        setBusy(false)
        setStatus(ready)
      }
      drawPitch(context, ball, keeper, aim.current)
    }

    function tick(now: number) {
      try {
        render(now)
        frame = requestAnimationFrame(tick)
      } catch (error) {
        setRenderError(error instanceof Error ? error : new Error(String(error)))
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  function shoot(x: number, duration = 420) {
    if (flight.current || restUntil.current) return
    aim.current = null
    flight.current = { target: { x, y: goal.line - 2 }, start: performance.now(), duration }
    setAttempts(value => value + 1)
    setBusy(true)
    setStatus('Şut çekildi…')
  }

  function position(event: PointerEvent<HTMLCanvasElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: (event.clientX - bounds.left) * width / bounds.width,
      y: (event.clientY - bounds.top) * height / bounds.height,
    }
  }

  function swipeTarget(start: Point, end: Point): Point {
    const rise = start.y - end.y
    const x = ballStart.x + (end.x - start.x) * (ballStart.y - goal.line) / Math.max(18, rise)
    return { x: Math.max(9, Math.min(width - 9, x)), y: goal.line }
  }

  function clearGesture(event: PointerEvent<HTMLCanvasElement>) {
    if (gesture.current?.id !== event.pointerId) return
    gesture.current = null
    aim.current = null
  }

  if (renderError) throw renderError

  return (
    <>
      <header className="screen-header flex items-center justify-between gap-3">
        <button className="secondary" onClick={onBack}>Geri</button>
        <h1>Şut Denemesi</h1>
      </header>
      <div className="score grid grid-cols-2" aria-label="Skor">
        <div>Gol <strong>{goals}</strong></div>
        <div>Şut <strong>{attempts}</strong></div>
      </div>
      <canvas
        ref={canvas}
        width={width}
        height={height}
        className="pitch match"
        aria-label="Dikey futbol sahası. Kaleye doğru kaydır veya hedeflediğin yere dokun."
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0 || flight.current || restUntil.current) return
          gesture.current = { id: event.pointerId, start: position(event) }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          const current = gesture.current
          if (current?.id !== event.pointerId) return
          const end = position(event)
          aim.current = current.start.y - end.y > 10 ? swipeTarget(current.start, end) : null
        }}
        onPointerUp={event => {
          const current = gesture.current
          if (current?.id !== event.pointerId) return
          const end = position(event)
          clearGesture(event)
          const distance = Math.hypot(end.x - current.start.x, end.y - current.start.y)
          if (distance < 12) {
            shoot(Math.max(9, Math.min(width - 9, end.x)))
          } else if (current.start.y - end.y > 10) {
            shoot(swipeTarget(current.start, end).x, Math.max(260, 560 - distance * 2))
          }
        }}
        onPointerCancel={clearGesture}
        onLostPointerCapture={clearGesture}
      />
      <p className="status" role="status">{status}</p>
      <button className="secondary shoot-button" disabled={busy} onClick={() => shoot(144)}>Ortaya Şut</button>
    </>
  )
}
