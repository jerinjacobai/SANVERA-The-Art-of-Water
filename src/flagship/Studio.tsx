import { useEffect, useState } from 'react'
import {
  find,
  Select,
  pic,
  imageFor,
  add,
  useLocal,
  download,
  Link,
  url,
} from './common'
const slots = [
  'Basin',
  'Basin mixer',
  'Shower',
  'Bathtub',
  'Bath filler',
  'Mirror',
  'Toilet',
  'Accessory',
]
const choices = [
  ['18002', '18003', '18015', '18017'],
  ['66101', '66201', '66301', '66401', '66501', '66601'],
  ['5097', '35-5061', '5105', '47-5177-1'],
  ['15016', '15015', '15017', '15018', '15019', '15020', '15021', '15022'],
  ['2055', '2036', '2082', '2024'],
  ['19004', '19001', '19002', '19005'],
  ['16010', '16009', '16011', '16013'],
  ['8701', '7308', '7313', '89305'],
]
const surfaces = [
  'Wall stone',
  'Floor',
  'Vanity',
  'Counter stone',
  'Ceiling accent',
  'Light',
]
const options = [
  ['Teal marble', 'Pale stone', 'Graphite'],
  ['Travertine', 'Slate', 'Ivory'],
  ['Walnut', 'Oak', 'Ebonised wood'],
  ['Limestone', 'Charcoal', 'White stone'],
  ['Sand', 'Teal', 'Clay'],
  ['Morning daylight', 'Warm evening', 'Architectural ambient', 'Hotel mood'],
]
const presets = [
  'Teal sanctuary',
  'Modern residence',
  'Minimal suite',
  'Hotel retreat',
]
const settings = [
  [0, 0, 0, 0, 0, 0],
  [2, 2, 1, 2, 1, 2],
  [1, 2, 1, 2, 0, 0],
  [2, 1, 2, 0, 2, 3],
]
const filters = [
  [
    'none',
    'grayscale(1) brightness(2.25) sepia(.24)',
    'grayscale(1) brightness(.75)',
  ],
  ['none', 'grayscale(.92) brightness(.48)', 'saturate(.25) brightness(1.18)'],
  ['none', 'saturate(.6) brightness(1.7)', 'grayscale(.9) brightness(.45)'],
  ['none', 'grayscale(1) brightness(.32)', 'saturate(.15) brightness(1.15)'],
  [
    'none',
    'sepia(1) hue-rotate(125deg) saturate(2) brightness(.55)',
    'sepia(.6) saturate(1.9) hue-rotate(-24deg)',
  ],
  [
    'none',
    'sepia(.48) saturate(1.35) brightness(.88)',
    'saturate(.68) contrast(1.1) brightness(.86)',
    'brightness(.55) sepia(.38) contrast(1.15)',
  ],
]
const views = ['Wide', 'Front', 'Basin', 'Shower', 'Bathtub']
const initial = {
  preset: 0,
  values: settings[0],
  items: choices.map((c) => ({
    id: find(c[0])!.id,
    finish: find(c[0])!.finishes[0]?.[0] || '',
  })),
}
export default function Studio() {
  const [d, set] = useLocal('design', initial),
    [view, look] = useState(0),
    [slot, select] = useState(0),
    [saved, mark] = useState(false),
    item = d.items[slot],
    p = find(item.id)!
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('light')
    if (q && options[5][+q])
      set((old) => ({
        ...old,
        values: old.values.map((v, i) => (i === 5 ? +q : v)),
      }))
  }, [])
  const edit = (v: typeof item) => {
    set({ ...d, items: d.items.map((a, i) => (i === slot ? v : a)) })
    mark(false)
  }
  const summary = [
    'SANVERA / Design Studio',
    presets[d.preset] + ' · concept palette',
    ...surfaces.map((n, i) => n + ' — ' + options[i][d.values[i]]),
    '',
    ...d.items.map(
      (a, i) =>
        slots[i] +
        ' — ' +
        find(a.id)!.name +
        ' ' +
        find(a.id)!.code +
        ' ' +
        a.finish,
    ),
    'Confirm compatibility, dimensions and availability before specification.',
  ].join('\n')
  return (
    <section className="studio">
      <div className="studioView">
        <small>Sanvera Design Studio</small>
        <h1>Compose your space.</h1>
        <p>Discover your ritual.</p>
        <div className="room">
          <svg
            viewBox="0 0 1672 941"
            role="img"
            aria-label="Illustrative bathroom with selected interior palette"
            style={{
              transformOrigin: [
                'center',
                'center',
                '17% 57%',
                '50% 49%',
                '88% 65%',
              ][view],
              transform: 'scale(' + [1, 1.14, 2.2, 1.9, 2.05][view] + ')',
              filter: filters[5][d.values[5]],
            }}
          >
            <defs>
              <mask id="wall">
                <rect x="0" y="100" width="1184" height="618" fill="white" />
                <circle cx="322" cy="316" r="173" />
                <rect y="534" width="625" height="155" />
                <rect x="229" y="503" width="185" height="43" />
                <rect x="317" y="440" width="24" height="74" />
                <rect x="765" y="326" width="126" height="61" />
                <path d="M1130 555L1185 544V737H1130Z M1087 484H1114V722H1087Z" />
              </mask>
            </defs>
            <image href={pic('room')} width="1672" height="941" />
            {[
              '',
              'polygon(0 77%,64% 74%,67% 78%,100% 78%,100% 100%,0 100%)',
              'inset(61.6% 62.9% 27.7% 1%)',
              'inset(57.9% 62.8% 38.5% 1%)',
              'inset(0 0 89.5%)',
            ].map(
              (clipPath, i) =>
                d.values[i] !== 0 && (
                  <image
                    key={i}
                    href={pic('room')}
                    width="1672"
                    height="941"
                    mask={i === 0 ? 'url(#wall)' : undefined}
                    style={{ clipPath, filter: filters[i][d.values[i]] }}
                  />
                ),
            )}
          </svg>
        </div>
        <div className="options">
          {views.map((n, i) => (
            <button key={n} aria-pressed={view === i} onClick={() => look(i)}>
              {n}
            </button>
          ))}
        </div>
        <p>
          Room concept. Interior tones change here. Exact fixtures appear in the
          separate catalogue preview. Confirm fit with the studio.
        </p>
      </div>
      <article>
        <Select
          label="Interior concept"
          value={String(d.preset)}
          options={presets.map((n, i) => [String(i), n])}
          onChange={(v) => set({ ...d, preset: +v, values: settings[+v] })}
        />
        <div className="grid2">
          {surfaces.map((n, i) => (
            <Select
              key={n}
              label={n}
              value={options[i][d.values[i]]}
              options={options[i]}
              onChange={(v) =>
                set({
                  ...d,
                  values: d.values.map((a, j) =>
                    i === j ? options[i].indexOf(v) : a,
                  ),
                })
              }
            />
          ))}
        </div>
        <h3>Catalogue selection</h3>
        <Select
          label="Fixture"
          value={slots[slot]}
          options={slots}
          onChange={(v) => select(slots.indexOf(v))}
        />
        <Select
          label="Model"
          value={p.id}
          options={choices[slot]
            .map((c) => find(c)!)
            .map((a) => [a.id, a.code + ' · ' + a.name])}
          onChange={(id) =>
            edit({ id, finish: find(id)!.finishes[0]?.[0] || '' })
          }
        />
        {p.finishes.length > 0 && (
          <Select
            label="Catalogue finish"
            value={item.finish}
            options={p.finishes.map((a) => a[0])}
            onChange={(finish) => edit({ ...item, finish })}
          />
        )}
        <a href={url(p)}>
          <img
            className="preview"
            src={pic(imageFor(p, item.finish))}
            alt={p.name + ' ' + p.code}
          />
        </a>
        <details>
          <summary>Review eight selections</summary>
          {d.items.map((a, i) => (
            <Link key={a.id} href={url(find(a.id)!)}>
              {slots[i]} · {find(a.id)!.code} {a.finish}
            </Link>
          ))}
        </details>
        <p>Saved on this device.</p>
        <button
          className="action"
          onClick={() => {
            add(d.items)
            mark(true)
          }}
        >
          {saved ? 'Added to shortlist' : 'Add selection to shortlist'}
        </button>
        <button
          className="lineLink"
          onClick={() => download('design', summary)}
        >
          Export design summary ↓
        </button>
        <a
          className="lineLink"
          href="/contact?design=1"
          onClick={() => sessionStorage.setItem('sv.brief', summary)}
        >
          Request consultation ↗
        </a>
        <button
          className="lineLink"
          onClick={() => {
            set(initial)
            look(0)
            select(0)
            mark(false)
          }}
        >
          Reset design
        </button>
      </article>
    </section>
  )
}
