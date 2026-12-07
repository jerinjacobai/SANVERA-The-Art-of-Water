import { useState } from 'react'
import {
  find,
  pic,
  query,
  Link,
  Tile,
  useList,
  save,
  Select,
  imageFor,
  download,
  useLocal,
  url,
} from './common'
const concepts = [
  'Private residence',
  'Hotel & resort',
  'Commercial space',
  'City apartment',
  'Restaurant',
  'Coastal villa',
  'Public facilities',
]
const images = [
  'garden',
  'suite',
  'room',
  'stone',
  'wall',
  'arrival',
  'kitchen',
]
const selections = [
  ['15021', '66101', '19004'],
  ['5097', '15016', '2055'],
  ['5018', '18002', '8920'],
  ['66401', '16010', '19001'],
  ['18003', '5018', '8701'],
  ['15016', '2036', '35-5061'],
  ['5028', '16009', '7308'],
]
function Concepts() {
  const [i, set] = useState(
    Number(query.get('concept')) in concepts ? Number(query.get('concept')) : 0,
  )
  return (
    <>
      <section className="duo dark">
        <img src={pic(images[i])} alt={concepts[i] + ' inspiration'} />
        <article>
          <small>Architectural concepts</small>
          <h1>{concepts[i]}</h1>
          <Select
            label="Application"
            value={concepts[i]}
            options={concepts}
            onChange={(v) => set(concepts.indexOf(v))}
          />
          <p>
            Design inspiration with suggested fittings. These scenes are
            illustrative and do not document completed installations.
          </p>
        </article>
      </section>
      <section className="page">
        <h2>Suggested pieces</h2>
        <div className="tiles">
          {selections[i].map((id) => (
            <Tile key={id} p={find(id)!} />
          ))}
        </div>
      </section>
    </>
  )
}
export default function Project() {
  const list = useList(),
    [notes, note] = useLocal('notes', ''),
    [draft, set] = useState(''),
    path = location.pathname.split('/')[1]
  const summary = [
    'SANVERA / Project shortlist',
    notes,
    ...list.map((a) => {
      const p = find(a.id)!
      return (
        a.qty +
        ' × ' +
        p.name +
        ' ' +
        p.code +
        ' ' +
        a.finish +
        ' ' +
        a.note +
        '\n' +
        location.origin +
        url(p)
      )
    }),
  ].join('\n')
  if (path === 'projects') return <Concepts />
  if (path === 'about')
    return (
      <section className="duo dark">
        <img src={pic('craft')} alt="A designer drawing a fitting" />
        <article>
          <small>Sanvera / The art of water</small>
          <h1>It begins with a line.</h1>
          <p>
            The arc of a stream. The pause before a tap is turned. Sanvera
            starts with these small movements and gives them form in brass,
            stone and glass.
          </p>
          <Link href="/collections">Discover the catalogue</Link>
          <Link href="/contact">Talk to the studio</Link>
        </article>
      </section>
    )
  if (path === 'experiences')
    return (
      <section className="duo">
        <img src="/images/golden-spa-sanctuary.jpg" alt="Original Golden Spa" />
        <article>
          <small>Sanvera / Archive</small>
          <h1>Previous experiences</h1>
          <p>
            Historical design demonstrations include illustrative models,
            specifications and contact details. Use the current catalogue for
            project enquiries.
          </p>
          {['Golden Spa', 'The Art of Water', 'Motion', 'Hydro Lab'].map(
            (n, i) => (
              <Link
                key={n}
                href={
                  '/experiences/' +
                  ['golden', 'monograph', 'motion', 'hydro'][i]
                }
              >
                {n}
              </Link>
            ),
          )}
          <Link href="/archive/standalone.html">Standalone 3D prototype</Link>
          <Link href="/archive/editorial.html">
            Original editorial snapshot
          </Link>
        </article>
      </section>
    )
  if (path === 'shortlist')
    return (
      <section className="page">
        <small>Project / Saved locally</small>
        <h1>Your shortlist</h1>
        {!list.length && (
          <p>
            Save a fitting from the catalogue or add a Design Studio selection.
          </p>
        )}
        {list.map((a, i) => {
          const p = find(a.id)!,
            edit = (patch: Partial<typeof a>) =>
              save(list.map((x, j) => (j === i ? { ...a, ...patch } : x)))
          return (
            <div className="item" key={a.id}>
              <a href={url(p)}>
                <img src={pic(imageFor(p, a.finish) + '-sm')} alt={p.name} />
                {p.name} · {p.code}
              </a>
              {!!p.finishes.length && (
                <Select
                  label="Finish"
                  value={a.finish}
                  options={['', ...p.finishes.map((b) => b[0])]}
                  onChange={(finish) => edit({ finish })}
                />
              )}
              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  max="9999"
                  value={a.qty}
                  onChange={(e) =>
                    edit({
                      qty: Math.max(
                        1,
                        Math.min(9999, Math.floor(+e.target.value)),
                      ),
                    })
                  }
                />
              </label>
              <label>
                Product notes
                <input
                  value={a.note}
                  onChange={(e) => edit({ note: e.target.value })}
                />
              </label>
              <button onClick={() => save(list.filter((x) => x !== a))}>
                Remove
              </button>
            </div>
          )
        })}
        <label>
          Project notes
          <textarea value={notes} onChange={(e) => note(e.target.value)} />
        </label>
        <button
          className="action"
          onClick={() => download('shortlist', summary)}
        >
          Export summary ↓
        </button>
        <Link href="/contact">Request quotation or consultation</Link>
        <Link href="/collections">Explore collections</Link>
      </section>
    )
  const p = find(query.get('id') || ''),
    brief = query.has('design')
      ? sessionStorage.getItem('sv.brief') || summary
      : p
        ? p.name + ' ' + p.code + ' ' + (query.get('finish') || '')
        : summary
  const address =
    (import.meta as unknown as { env: Record<string, string> }).env
      .VITE_ENQUIRY_EMAIL || 'projects@sanvera.com'
  return (
    <section className="duo">
      <img
        src={pic('suite')}
        alt="A quiet bathroom overlooking the landscape"
      />
      <article>
        <small>Contact / Sanvera</small>
        <h1>Project enquiry</h1>
        <p>
          Prepare a draft for {address}. Review and send it in your email app.
          This site does not deliver messages.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            set(
              [
                d.get('type'),
                d.get('name'),
                d.get('email'),
                d.get('message'),
                d.get('brief'),
              ].join('\n\n'),
            )
          }}
          onChange={() => set('')}
        >
          <label>
            Name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Request
            <select name="type">
              <option>Project consultation</option>
              <option>Quotation</option>
              <option>Product information</option>
            </select>
          </label>
          <label>
            Message
            <textarea name="message" />
          </label>
          <label>
            Included selection
            <textarea name="brief" defaultValue={brief} />
          </label>
          <button className="action">Prepare email</button>
        </form>
        {draft && (
          <div role="status">
            <p>
              Draft ready. Nothing has been sent. For long selections, copy the
              full text or attach the download.
            </p>
            <textarea aria-label="Complete draft" readOnly value={draft} />
            <Link
              href={
                'mailto:' +
                address +
                '?subject=Sanvera%20project%20enquiry&body=' +
                encodeURIComponent(draft)
              }
            >
              Open email app
            </Link>
            <button
              className="lineLink"
              onClick={() => download('enquiry', draft)}
            >
              Download draft ↓
            </button>
          </div>
        )}
      </article>
    </section>
  )
}
