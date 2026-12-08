import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Bookmark, Search, X, ArrowUpRight } from 'lucide-react'
import { pic, useList, Missing, pad } from './common'
import './house.css'
const Home = lazy(() => import('./Home')),
  Catalogue = lazy(() => import('./Catalogue')),
  Studio = lazy(() => import('./Studio')),
  Showroom = lazy(() => import('./Showroom')),
  Lab = lazy(() => import('./Lab')),
  Project = lazy(() => import('./Project'))
const nav = [
  'Collections',
  'Showroom',
  'Design Studio',
  'Water Lab',
  'Materials',
  'Projects',
  'About',
  'Contact',
]
const paths = [
  'collections',
  'showroom',
  'studio',
  'water-lab',
  'materials',
  'projects',
  'about',
  'contact',
]
const art = [
  'detail',
  'arrival',
  'room',
  'ritual',
  'metal',
  'garden',
  'hand',
  'suite',
]
const path = location.pathname.split('/')[1]
function Brand() {
  return (
    <a className="brandHome" href="/" aria-label="Sanvera home">
      <img
        className="brand"
        src="/images/sanvera-white.svg"
        width="364"
        height="229"
        alt="Sanvera"
      />
    </a>
  )
}
export default function Shell() {
  const count = useList().length,
    dialog = useRef<HTMLDialogElement>(null),
    [hover, set] = useState(1),
    [solid, shade] = useState(false)
  useEffect(() => {
    const scroll = () => shade(scrollY > 25)
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  useEffect(() => {
    document.title =
      (nav[paths.indexOf(path)] ||
        (
          {
            products: 'Product',
            shortlist: 'Project shortlist',
            experiences: 'Experience archive',
          } as Record<string, string>
        )[path] ||
        'The Art of Water') + ' — SANVERA'
    const error = (e: Event) => {
      const im = e.target
      if (im instanceof HTMLImageElement && !im.dataset.failed) {
        im.dataset.failed = 'yes'
        im.alt = 'Image unavailable. ' + im.alt
        im.src = '/unavailable.svg'
      }
    }
    document.addEventListener('error', error, true)
    return () => document.removeEventListener('error', error, true)
  }, [])
  const page = !path ? (
    <Home />
  ) : ['collections', 'products', 'materials'].includes(path) ? (
    <Catalogue />
  ) : path === 'studio' ? (
    <Studio />
  ) : path === 'showroom' ? (
    <Showroom />
  ) : path === 'water-lab' ? (
    <Lab />
  ) : ['projects', 'about', 'contact', 'shortlist', 'experiences'].includes(
      path,
    ) ? (
    <Project />
  ) : (
    <Missing />
  )
  return (
    <div className="house">
      <a className="skip" href="#main">
        Skip to content
      </a>
      {!path && (
        <a className="skip" href="/collections?view=list">
          Skip experience
        </a>
      )}
      <header className={'mast ' + (!path && !solid ? 'clear' : '')}>
        <Brand />
        <nav>
          {[0, 1, 2, 4, 5].map((i) => (
            <a
              key={i}
              aria-current={path === paths[i] ? 'page' : undefined}
              href={'/' + paths[i]}
            >
              {nav[i]}
            </a>
          ))}
        </nav>
        <div className="tools">
          <a aria-label="Search catalogue" href="/collections?view=list">
            <Search />
          </a>
          <a aria-label={'Shortlist, ' + count + ' products'} href="/shortlist">
            <Bookmark />
            {count || null}
          </a>
          <button
            aria-label="Open menu"
            onClick={() => dialog.current?.showModal()}
          >
            <span>Menu</span>
            <i />
          </button>
        </div>
      </header>
      <dialog ref={dialog} className="menu" aria-label="Main menu">
        <img loading="lazy" src={pic(art[hover])} alt="" />
        <button aria-label="Close menu" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <Brand />
        <nav>
          {nav.map((n, i) => (
            <a
              key={n}
              href={'/' + paths[i]}
              onFocus={() => set(i)}
              onMouseEnter={() => set(i)}
            >
              <small>{pad(i + 1)}</small>
              {n}
              <ArrowUpRight />
            </a>
          ))}
          <a href="/experiences">
            <small>Experience archive</small>
          </a>
        </nav>
      </dialog>
      <main id="main" className={path ? 'inside' : ''}>
        <Suspense
          fallback={
            <span className="sr-only" role="status">
              Opening Sanvera…
            </span>
          }
        >
          {page}
        </Suspense>
      </main>
      <footer>
        <Brand />
        <a href="/collections?view=list">Product index</a>
        <a href="/shortlist">Shortlist ({count})</a>
        <a href="/contact">Project enquiry</a>
        <a href="/experiences">Previous experiences</a>
      </footer>
    </div>
  )
}
