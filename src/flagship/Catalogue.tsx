import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import {
  products,
  groups,
  covers,
  pic,
  query,
  find,
  Tile,
  Link,
  Missing,
  Select,
  pad,
} from './common'
import { Detail, FinishStudy } from './Viewer'
export default function Catalogue() {
  const [hover, set] = useState(0),
    [group, g] = useState(query.get('group') || ''),
    [term, t] = useState(query.get('q') || ''),
    [limit, more] = useState(32)
  if (location.pathname.startsWith('/materials')) return <FinishStudy />
  if (location.pathname.startsWith('/products')) {
    const p = find(location.pathname.split('/')[2])
    return p ? (
      <>
        <Detail p={p} />
        <section className="page">
          <h2>Related pieces</h2>
          <div className="tiles">
            {products
              .filter((a) => a.group === p.group && a !== p)
              .slice(0, 4)
              .map((a) => (
                <Tile key={a.id} p={a} />
              ))}
          </div>
        </section>
      </>
    ) : (
      <Missing />
    )
  }
  if (!query.has('view') && !query.has('group') && !query.has('q'))
    return (
      <section className="explorer">
        <div>
          <header>
            <small>Sanvera / Object index</small>
            <h1>Collections</h1>
            <Link href="/collections?view=list">
              Search all {products.length} records
            </Link>
          </header>
          <div className="rail">
            {groups.map((n, i) => (
              <a
                className="family"
                key={n}
                href={'/collections?group=' + encodeURIComponent(n)}
                onFocus={() => set(i)}
                onMouseEnter={() => set(i)}
              >
                <img loading="lazy" src={pic(covers[i])} alt="" />
                <small>{pad(i + 1)}</small>
                {n}
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </div>
        <img
          key={hover}
          src={pic(covers[hover])}
          alt={groups[hover] + ' collection study'}
        />
      </section>
    )
  const matches = products.filter(
    (p) =>
      (!group || p.group === group) &&
      term
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((w) =>
          [
            p.code,
            p.name,
            p.group,
            p.family,
            p.pages,
            ...p.finishes.map((f) => f[0]),
          ]
            .join(' ')
            .toLowerCase()
            .includes(w),
        ),
  )
  const update = (s: string, c: string) => {
    t(s)
    g(c)
    more(32)
    history.replaceState(
      null,
      '',
      '/collections?view=list&' + new URLSearchParams({ q: s, group: c }),
    )
  }
  return (
    <section className="page">
      <a href="/collections">← Collections</a>
      <h1>Product index</h1>
      <div className="row">
        <label>
          Search by code, series or finish
          <input
            type="search"
            placeholder="Try 5097 or brushed gold"
            value={term}
            onChange={(e) => update(e.target.value, group)}
          />
        </label>
        <Select
          label="Collection"
          value={group}
          options={[['', 'All collections'], ...groups]}
          onChange={(v) => update(term, v)}
        />
      </div>
      <p role="status">{matches.length} records</p>
      <div className="tiles">
        {matches.slice(0, limit).map((p) => (
          <Tile key={p.id} p={p} />
        ))}
      </div>
      {limit < matches.length && (
        <button className="action" onClick={() => more(limit + 32)}>
          Show more
        </button>
      )}
    </section>
  )
}
