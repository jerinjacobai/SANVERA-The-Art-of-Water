import { lazy, Suspense, useState } from 'react'
import { Water } from './Water'
import { find, Link, url } from './common'
const Orbit = lazy(() => import('./Orbit'))
export default function Lab() {
  const [i, set] = useState(0),
    [orbit, show] = useState(false),
    [failed, fail] = useState(false)
  const p = find(['66101', '35-5061', '18002', '15016'][i])!
  return (
    <section className="duo dark lab">
      {orbit && !failed ? (
        <Suspense fallback={<Water index={i} />}>
          <Orbit key={i} index={i} fail={() => fail(true)} />
        </Suspense>
      ) : (
        <Water key={i} index={i} />
      )}
      <article>
        <small>Sanvera / Flow studies</small>
        <h1>The Water Lab</h1>
        <div className="options">
          {['Faucet', 'Shower', 'Basin', 'Bath'].map((n, j) => (
            <button key={n} aria-pressed={i === j} onClick={() => set(j)}>
              {n}
            </button>
          ))}
        </div>
        <p>
          {orbit && !failed
            ? 'Drag to rotate the illustrative form. These study models are independent of the catalogue and show no measured performance.'
            : 'Switch the water on and off to study the stream. The flow and surface effects are illustrative.'}
        </p>
        {failed ? (
          <p>3D unavailable. The image study remains interactive.</p>
        ) : (
          <button className="action" onClick={() => show(!orbit)}>
            {orbit ? 'Return to image study' : 'Rotate illustrative 3D study'}
          </button>
        )}
        <Link href={url(p)}>Related catalogue piece · {p.code}</Link>
      </article>
    </section>
  )
}
