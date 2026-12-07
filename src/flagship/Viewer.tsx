import { useState, useRef } from 'react'
import { Maximize, Minus, Plus } from 'lucide-react'
import {
  find,
  products,
  pic,
  Select,
  Save,
  Link,
  url,
  query,
  imageFor,
  type Product,
} from './common'
export function Inspect({
  p,
  split = false,
  onFinish,
  initial = '',
}: {
  p: Product
  split?: boolean
  onFinish?: (s: string) => void
  initial?: string
}) {
  const [img, set] = useState(imageFor(p, initial)),
    [other, second] = useState(p.finishes.find((a) => a[1] !== img)?.[1] || ''),
    [compare, toggle] = useState(split),
    [cut, move] = useState(50),
    [light, aim] = useState(52),
    [zoom, z] = useState(1),
    [sil, silhouette] = useState(false),
    [center, pan] = useState('50% 50%')
  const ref = useRef<HTMLDivElement>(null),
    finish = p.finishes.find((a) => a[1] === img)?.[0] || ''
  const change = (v: string) => {
    if (v === other) second(img)
    set(v)
    onFinish?.(p.finishes.find((a) => a[1] === v)?.[0] || '')
    aim(v === img ? light : 65)
  }
  return (
    <div className="inspect" ref={ref}>
      <div
        className={'plate lens ' + (sil ? 'silhouette' : '')}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect(),
            x = ((e.clientX - b.left) / b.width) * 100
          pan(x + '% ' + ((e.clientY - b.top) / b.height) * 100 + '%')
          if (!compare) aim(Math.round(x))
        }}
      >
        {[img, ...(compare ? [other] : [])].map((s, i) => (
          <div
            key={i}
            className="sample"
            style={{ clipPath: i ? 'inset(0 0 0 ' + cut + '%)' : undefined }}
          >
            <img
              src={pic(s)}
              alt={
                p.name +
                ' ' +
                p.code +
                ' ' +
                (p.finishes.find((a) => a[1] === s)?.[0] || '')
              }
              style={{
                transform: 'scale(' + zoom + ')',
                transformOrigin: center,
              }}
            />
          </div>
        ))}
        <div
          className="light"
          style={{
            background:
              'radial-gradient(ellipse at ' +
              light +
              '% 34%, #fff4, transparent 29%, #08252b24 85%)',
          }}
        />
        {compare && (
          <>
            <i style={{ left: cut + '%' }} />
            <div className="finishLabels">
              <span>{finish}</span>
              <span>{p.finishes.find((a) => a[1] === other)?.[0]}</span>
            </div>
          </>
        )}
      </div>
      <div className="controls">
        <button
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => z(zoom - 0.5)}
        >
          <Minus />
        </button>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 3}
          onClick={() => z(zoom + 0.5)}
        >
          <Plus />
        </button>
        <button
          aria-label="Toggle fullscreen"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen()
            else if (document.fullscreenEnabled)
              void ref.current?.requestFullscreen()
            else ref.current?.classList.toggle('expanded')
          }}
        >
          <Maximize />
        </button>
        <button aria-pressed={sil} onClick={() => silhouette(!sil)}>
          Silhouette
        </button>
        <label>
          Light
          <input
            type="range"
            value={light}
            onChange={(e) => aim(+e.target.value)}
          />
        </label>
      </div>
      {p.images.length > 1 && (
        <div className="options">
          {p.images.map((s, i) => (
            <button key={s} aria-pressed={img === s} onClick={() => change(s)}>
              {p.finishes.find((a) => a[1] === s)?.[0] || 'View ' + (i + 1)}
            </button>
          ))}
        </div>
      )}
      {p.finishes.length > 1 && (
        <>
          <button
            className="lineLink"
            aria-pressed={compare}
            onClick={() => toggle(!compare)}
          >
            {compare ? 'Single finish' : 'Compare finishes'}
          </button>
          {compare && (
            <div className="row">
              <Select
                label={'Left · ' + finish + ' / Right'}
                value={other}
                options={p.finishes
                  .filter((a) => a[1] !== img)
                  .map(([n, v]) => [v, n])}
                onChange={second}
              />
              <label>
                Split position
                <input
                  type="range"
                  value={cut}
                  onChange={(e) => move(+e.target.value)}
                />
              </label>
            </div>
          )}
        </>
      )}
    </div>
  )
}
export function FinishStudy({ compact = false }) {
  const options = products.filter((p) => p.finishes.length > 1),
    [id, set] = useState(options[0].id),
    p = find(id)!,
    [f, finish] = useState('')
  return (
    <section className="duo reverse study">
      <Inspect key={id} p={p} onFinish={finish} split={!compact} />
      <article>
        <small>{compact ? '05 / ' : ''}Material explorer</small>
        <h2>The language of material.</h2>
        <p>
          Move the light across the catalogue photograph. Compare the tones side
          by side. Screen lighting is illustrative.
        </p>
        <Select
          label="Fitting"
          value={id}
          options={options.map((a) => [a.id, a.name + ' · ' + a.code])}
          onChange={(v) => {
            set(v)
            finish('')
          }}
        />
        <p>{f || p.finishes[0][0]} · Catalogue finish</p>
        <Save p={p} finish={f || p.finishes[0][0]} />
        <Link href={compact ? '/materials' : url(p)}>
          {compact ? 'Explore materials' : 'Product details'}
        </Link>
      </article>
    </section>
  )
}
export function Detail({ p }: { p: Product }) {
  const [f, finish] = useState(query.get('finish') || p.finishes[0]?.[0] || ''),
    [other, compare] = useState(''),
    q = find(other)
  return (
    <>
      <section className="duo product">
        <Inspect p={p} initial={f} onFinish={finish} />
        <article>
          <a href={'/collections?group=' + encodeURIComponent(p.group)}>
            ← {p.group}
          </a>
          <small>
            Model {p.code} / {p.family}
          </small>
          <h1>{p.name}</h1>
          <p>Sanvera catalogue · {p.pages}</p>
          <p>
            {f
              ? 'Pictured finish · ' + f
              : 'Contact the studio to confirm finish availability.'}
          </p>
          <Save p={p} finish={f} />
          <Link
            href={'/contact?id=' + p.id + '&finish=' + encodeURIComponent(f)}
          >
            Enquire about {p.code}
          </Link>
          {p.docs.map((d, i) => (
            <a
              className="lineLink"
              key={d}
              href={'/house/' + d}
              target="_blank"
              rel="noreferrer"
            >
              Technical drawing {i + 1} ↗
            </a>
          ))}
          <Select
            label="Compare with another fitting"
            value={other}
            options={[
              '',
              ...products
                .filter((a) => a !== p)
                .map((a) => [a.id, a.code + ' · ' + a.name]),
            ]}
            onChange={compare}
          />
        </article>
      </section>
      {q && (
        <section className="page grid2">
          {[p, q].map((a) => (
            <div key={a.id}>
              <Link href={url(a)}>
                {a.name} · {a.code}
              </Link>
              <Inspect p={a} initial={a === p ? f : ''} />
              <p>
                {a.finishes.map((b) => b[0]).join(' / ') ||
                  'Confirm finishes with the studio'}
              </p>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
