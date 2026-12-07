import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { ArrowUpRight, Bookmark, Check } from 'lucide-react'
import data from './catalogue.json'
export type Product = {
  id: string
  code: string
  name: string
  group: string
  family: string
  pages: string
  images: string[]
  docs: string[]
  finishes: string[][]
}
export const products: Product[] = data
export const find = (id: string) =>
  products.find((p) => p.id === id || encodeURIComponent(p.id) === id) ||
  products.find((p) => p.code === id)
export const pic = (name: string) => '/house/' + name + '.webp'
export const url = (p: Product) => '/products/' + p.id
export const query = new URLSearchParams(location.search)
export const motion = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches
export const groups = [
  'Mixers',
  'Showers',
  'Basins',
  'Bathtubs',
  'Faucets',
  'Bath fillers',
  'Kitchen',
  'Mirrors',
  'Toilets',
  'Accessories',
  'Drainage',
  'Public areas',
]
export const covers = [
  'ritual',
  'stone',
  'basin',
  'arrival',
  'wall',
  'bath',
  'metal',
  'room',
  'garden',
  'hardware',
  'suite',
  'kitchen',
]
export const pad = (i: number) => String(i).padStart(2, '0')
export function Link({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) {
  return (
    <a className="lineLink" href={href}>
      {children}
      <ArrowUpRight size={17} />
    </a>
  )
}
export function read<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem('sv.' + key) || 'null') ?? initial
  } catch {
    return initial
  }
}
export function write(key: string, value: unknown) {
  try {
    localStorage.setItem('sv.' + key, JSON.stringify(value))
  } catch {
    document.body.dataset.storage = 'unavailable'
  }
}
export function useLocal<T>(key: string, initial: T) {
  const [v, set] = useState<T>(() => read(key, initial))
  useEffect(() => write(key, v), [key, v])
  return [v, set] as const
}
export type Item = { id: string; finish: string; qty: number; note: string }
let list = read<Item[]>('list', []).filter((i) => find(i.id))
const subs = new Set<() => void>()
function subscribe(fn: () => void) {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}
export function useList() {
  return useSyncExternalStore(subscribe, () => list)
}
export function save(next: Item[]) {
  list = next
  write('list', list)
  subs.forEach((f) => f())
}
window.addEventListener('pageshow', () => {
  list = read<Item[]>('list', list).filter((i) => find(i.id))
  subs.forEach((f) => f())
})
export const imageFor = (p: Product, f: string) =>
  p.finishes.find((a) => a[0] === f)?.[1] || p.images[0]
export function add(items: { id: string; finish: string }[]) {
  let next = [...list]
  for (const item of items) {
    let i = next.findIndex((x) => x.id === item.id)
    if (i < 0) next.push({ ...item, qty: 1, note: '' })
    else next[i] = { ...next[i], ...item }
  }
  save(next)
}
export function Save({ p, finish = '' }: { p: Product; finish?: string }) {
  const l = useList(),
    old = l.find((i) => i.id === p.id),
    same = old && (!finish || old.finish === finish)
  return (
    <button
      className="action"
      aria-pressed={!!same}
      onClick={() =>
        same ? save(l.filter((i) => i !== old)) : add([{ id: p.id, finish }])
      }
    >
      {same ? <Check /> : <Bookmark />}
      {same ? 'Saved · Remove' : old ? 'Update finish' : 'Add to shortlist'}
    </button>
  )
}
export function download(name: string, body: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([body], { type: 'text/plain;charset=utf-8' }),
  )
  a.download = 'Sanvera-' + name + '.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
export function Tile({ p }: { p: Product }) {
  return (
    <a className="tile" href={url(p)}>
      <img
        loading="lazy"
        src={pic(p.images[0] + '-sm')}
        alt={p.name + ' ' + p.code}
      />
      <small>
        {p.group} / {p.code}
      </small>
      <h3>
        {p.name} <ArrowUpRight size={18} />
      </h3>
    </a>
  )
}
export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: (string | string[])[]
  onChange: (s: string) => void
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) =>
          typeof o === 'string' ? (
            <option key={o}>{o}</option>
          ) : (
            <option key={o[0]} value={o[0]}>
              {o[1]}
            </option>
          ),
        )}
      </select>
    </label>
  )
}
export function Missing() {
  return (
    <section className="page">
      <h1>Page unavailable</h1>
      <Link href="/collections">Explore collections</Link>
    </section>
  )
}
