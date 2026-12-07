import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Plus, RotateCcw, X } from 'lucide-react'
import { find, pic, Select, Link, Save, url, pad } from './common'
import { Inspect } from './Viewer'
import type { View } from './Gallery'
const zones = [
  ['Bath sanctuary', 'arrival', '15016'],
  ['Mixer gallery', 'ritual', '66101'],
  ['Shower chamber', 'stone', '5097'],
  ['Basin gallery', 'basin', '18002'],
  ['Mirror gallery', 'room', '19004'],
  ['Ceramics', 'garden', '16010'],
  ['Kitchen', 'metal', '2245-1'],
  ['Accessories', 'hardware', '8701'],
  ['Public spaces', 'kitchen', '5018'],
  ['Drainage', 'suite', '8920'],
]
const clamp = (n: number, l: number, h: number) => Math.max(l, Math.min(h, n))
export default function Showroom() {
  const [zone, set] = useState(
      clamp(
        Number(new URLSearchParams(location.search).get('zone')) | 0,
        0,
        zones.length - 1,
      ),
    ),
    [free, mode] = useState(false),
    [focus, open] = useState(false),
    [flat, fallback] = useState(false),
    [finish, f] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null),
    pin = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    engine = useRef<{ request: () => void; dispose: () => void }>(),
    view = useRef<View>({ zone, focus: false, x: 0, yaw: 0, pitch: 0 }),
    drag = useRef<number[]>(),
    moved = useRef(false)
  const p = find(zones[zone][2])!
  function go(n: number, detail = false) {
    n = clamp(n, 0, zones.length - 1)
    set(n)
    open(detail)
    f('')
    Object.assign(view.current, {
      zone: n,
      focus: detail,
      x: 0,
      yaw: 0,
      pitch: 0,
    })
    engine.current?.request()
  }
  useEffect(() => {
    if (flat) return
    let live = true
    const fail = () => {
      if (live) fallback(true)
    }
    import('./Gallery')
      .then(({ gallery }) => {
        if (live)
          engine.current = gallery(
            canvas.current!,
            pin.current!,
            zones,
            view.current,
            fail,
            (i) => {
              if (!moved.current) go(i, true)
            },
          )
      })
      .catch(fail)
    return () => {
      live = false
      engine.current?.dispose()
      engine.current = undefined
    }
  }, [flat])
  useEffect(() => {
    if (focus) dialog.current?.showModal()
    else dialog.current?.close()
  }, [focus])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (focus || e.target instanceof HTMLSelectElement) return
      if (e.key === 'Escape') go(zone)
      if (['ArrowLeft', 'ArrowRight'].includes(e.key))
        go(zone + (e.key === 'ArrowLeft' ? -1 : 1))
      if (free && ['a', 'd'].includes(e.key)) {
        view.current.x = clamp(
          view.current.x + (e.key === 'a' ? -0.45 : 0.45),
          -3,
          3,
        )
        engine.current?.request()
      }
      if (free && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        view.current.pitch = clamp(
          view.current.pitch + (e.key === 'ArrowUp' ? 0.1 : -0.1),
          -0.32,
          0.32,
        )
        engine.current?.request()
      }
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [zone, focus, free])
  return (
    <>
      <section className="show">
        <div
          className="stage"
          onPointerDown={(e) => {
            moved.current = false
            drag.current = [
              e.clientX,
              e.clientY,
              view.current.yaw,
              view.current.pitch,
            ]
            if (e.target instanceof HTMLCanvasElement)
              e.target.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.buttons) return
            const [x, y, a, b] = drag.current,
              dx = e.clientX - x,
              dy = e.clientY - y
            if (Math.abs(dx) + Math.abs(dy) > 7) moved.current = true
            if (free) {
              view.current.yaw = clamp(a + dx * 0.003, -0.86, 0.86)
              view.current.pitch = clamp(b + dy * 0.002, -0.32, 0.32)
              engine.current?.request()
            }
          }}
          onPointerUp={(e) => {
            if (
              drag.current &&
              Math.abs(e.clientX - drag.current[0]) > (free ? 210 : 65)
            )
              go(zone + (e.clientX < drag.current[0] ? 1 : -1))
            drag.current = undefined
          }}
        >
          {flat ? (
            <img src={pic(zones[zone][1])} alt={zones[zone][0]} />
          ) : (
            <canvas
              ref={canvas}
              aria-label="Spatial exhibition. Use the gallery controls below to navigate."
            />
          )}
          <button
            style={
              flat
                ? { visibility: 'visible', left: '50%', top: '46%' }
                : undefined
            }
            className="pin"
            ref={pin}
            aria-label={'Inspect ' + p.code}
            onClick={() => go(zone, true)}
          >
            <Plus />
          </button>
        </div>
        <div className="showTop">
          <div className="options">
            {['Guided', 'Free exploration'].map((n, i) => (
              <button
                key={n}
                aria-pressed={free === !!i}
                onClick={() => {
                  mode(!!i)
                  go(zone)
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <button aria-label="Reset view" onClick={() => go(zone)}>
            <RotateCcw />
          </button>
        </div>
        <div className="showBottom">
          <div>
            <small>
              {pad(zone + 1)} / {pad(zones.length)} ·{' '}
              {flat ? 'Image tour' : 'Spatial showroom'}
            </small>
            <h1 aria-live="polite">{zones[zone][0]}</h1>
            <button className="lineLink" onClick={() => go(zone, true)}>
              Inspect {p.name} · {p.code} <Plus />
            </button>
          </div>
          <div className="controls">
            <button
              aria-label="Previous gallery"
              disabled={!zone}
              onClick={() => go(zone - 1)}
            >
              <ArrowLeft />
            </button>
            <Select
              label="Go to gallery"
              value={String(zone)}
              options={zones.map(([n], i) => [String(i), n])}
              onChange={(v) => go(+v)}
            />
            <button
              aria-label="Next gallery"
              disabled={zone === zones.length - 1}
              onClick={() => go(zone + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <p className="caption">
        {flat
          ? 'Choose a gallery or swipe between images.'
          : free
            ? 'Drag to look around. Use A and D to move sideways. Swipe across a gallery or use the arrows to travel.'
            : 'Follow the galleries with the arrows or swipe.'}{' '}
        Select a display to inspect the catalogue piece. Rooms are illustrative.{' '}
        {!flat && (
          <button onClick={() => fallback(true)}>Use image tour</button>
        )}
      </p>
      <dialog className="focusPanel" ref={dialog} onCancel={() => go(zone)}>
        <button aria-label="Return to gallery" onClick={() => go(zone)}>
          <X />
        </button>
        <small>
          {p.family} / {p.code}
        </small>
        <h2>{p.name}</h2>
        <Inspect key={p.id} p={p} onFinish={f} />
        <Save p={p} finish={finish || p.finishes[0]?.[0]} />
        <Link href={url(p)}>
          {p.docs.length ? 'Details and drawings' : 'Product details'}
        </Link>
        <Link
          href={
            '/contact?id=' +
            p.id +
            '&finish=' +
            encodeURIComponent(finish || p.finishes[0]?.[0] || '')
          }
        >
          Enquire
        </Link>
      </dialog>
    </>
  )
}
