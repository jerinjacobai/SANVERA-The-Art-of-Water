import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  AudioLines,
  MoveRight,
} from 'lucide-react'
import { pic, pad, Link, motion, find, url, groups, covers } from './common'
import { Water } from './Water'
import { FinishStudy } from './Viewer'
const chapters = [
  'Arrival',
  'The ritual of water',
  'Form and precision',
  'Collections',
  'Material and finish',
  'The personal space',
  'Spatial showroom',
  'Architecture',
  'Discover Sanvera',
]
function Sound() {
  const ctx = useRef<AudioContext>(),
    [on, set] = useState(false)
  useEffect(
    () => () => {
      void ctx.current?.close()
    },
    [],
  )
  async function toggle() {
    if (!ctx.current) {
      const c = (ctx.current = new AudioContext()),
        b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate),
        d = b.getChannelData(0)
      let last = 0
      for (let i = 0; i < d.length; i++) {
        last = (last + 0.025 * (Math.random() * 2 - 1)) / 1.025
        d[i] = last * (0.55 + 0.23 * Math.sin((i / d.length) * Math.PI * 4))
      }
      const s = c.createBufferSource()
      s.buffer = b
      s.loop = true
      s.connect(c.destination)
      s.start()
    }
    await (on ? ctx.current.suspend() : ctx.current.resume())
    set(!on)
  }
  return (
    <button className="sound" aria-pressed={on} onClick={toggle}>
      <AudioLines />
      Sound {on ? 'on' : 'off'}
    </button>
  )
}
export default function Home() {
  const [light, lightSet] = useState(0),
    [space, spaceSet] = useState(0),
    [project, projectSet] = useState(0)
  const [chapter, set] = useState(0),
    [group, g] = useState(0),
    [drawing, draw] = useState(0),
    hero = useRef<HTMLDivElement>(null)
  const jump = (i: number) =>
    document
      .getElementById('chapter' + i)
      ?.scrollIntoView({ behavior: motion() ? 'smooth' : 'instant' })
  useEffect(() => {
    const update = () => {
      const el = hero.current
      if (!el) return
      const t = Math.min(
        1,
        Math.max(0, scrollY / Math.max(1, el.offsetHeight - innerHeight)),
      )
      el.style.setProperty('--travel', String(t))
      el.classList.toggle('entered', t > 0.62)
      set(
        chapters.reduce(
          (n, _, i) =>
            (document.getElementById('chapter' + i)?.getBoundingClientRect()
              .top ?? Infinity) <
            innerHeight * 0.52
              ? i
              : n,
          0,
        ),
      )
    }
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])
  const p = find('66101')!
  return (
    <>
      <div id="chapter0" className="approach" ref={hero}>
        <div className="arrival">
          <picture>
            <source media="(max-width:650px)" srcSet={pic('small')} />
            <img
              fetchPriority="high"
              src={pic('arrival')}
              alt="A coastal bathing pavilion in teal stone, inspired by Sanvera bath 15016"
            />
          </picture>
          <div className="pool" />
          <div className="flowFrame" aria-hidden="true">
            <svg viewBox="0 0 1672 941">
              <path
                d="M823 352 Q847 355 862 442"
                stroke="#cce9ed66"
                strokeWidth="9"
                fill="none"
              />
              <path
                className="rain"
                d="M823 352 Q847 355 862 442"
                stroke="#fff"
                strokeWidth="2"
                strokeDasharray="10 5 2 6"
                fill="none"
              />
              {[0, 1, 2].map((i) => (
                <ellipse
                  key={i}
                  className="ripple"
                  cx="862"
                  cy="442"
                  rx="25"
                  ry="6"
                  stroke="white"
                  fill="none"
                  style={{ animationDelay: -i * 0.78 + 's' }}
                />
              ))}
            </svg>
          </div>
          <div className="veil" />
          <div className="intro">
            <small className="eyebrow">
              Sanvera &nbsp; / &nbsp; Architectural sanitaryware
            </small>
            <h1>
              The Art
              <br />
              of <em>Water.</em>
            </h1>
            <div className="invites">
              <button className="enter" onClick={() => jump(1)}>
                Enter the experience <MoveRight />
              </button>
              <a href="/collections">
                Explore collections <ArrowRight />
              </a>
            </div>
          </div>
          <a href="/products/117-15016" className="arrivalDetail">
            <small>Bath study / 15016</small>Freestanding bath <ArrowRight />
          </a>
          <div className="base">
            <Sound />
            <button className="scrollHint" onClick={() => jump(1)}>
              Scroll to explore <ArrowDown />
            </button>
            <span className="counter">
              01 <i /> 09
            </span>
          </div>
        </div>
      </div>
      <nav className="steps" aria-label="Journey chapters">
        <button
          aria-label="Previous chapter"
          onClick={() => jump((chapter + 8) % 9)}
        >
          <ArrowLeft />
        </button>
        <button
          aria-label="Next chapter"
          onClick={() => jump((chapter + 1) % 9)}
        >
          <ArrowRight />
        </button>
      </nav>
      {chapter > 0 && (
        <select
          className="chapterPicker"
          aria-label="Jump to chapter"
          value={chapter}
          onChange={(e) => jump(+e.target.value)}
        >
          {chapters.map((n, i) => (
            <option key={n} value={i}>
              {pad(i + 1)} / {n}
            </option>
          ))}
        </select>
      )}
      <section id="chapter1" className="duo dark">
        <Water start />
        <article>
          <small>02 / The Water Lab</small>
          <h2>
            The ritual
            <br />
            of water.
          </h2>
          <p>
            Lift the lever. Follow the stream from the edge of the spout to the
            surface of the basin.
          </p>
          <Link href="/water-lab">Enter the Water Lab</Link>
        </article>
      </section>
      <section id="chapter2" className="duo reverse">
        <div className="plate">
          <img
            loading="lazy"
            src={pic(drawing === 2 ? 'drawing' : p.images[0])}
            className={drawing === 1 ? 'silhouette' : ''}
            alt={
              drawing === 2
                ? 'Model 66101 dimensioned front and side elevations'
                : '66101 low spout basin mixer'
            }
          />
        </div>
        <article>
          <small>03 / Series 661</small>
          <h2>
            Form and
            <br />
            precision.
          </h2>
          <div className="options">
            {['Exterior', 'Silhouette', 'Technical drawing'].map((n, i) => (
              <button
                key={n}
                aria-pressed={drawing === i}
                onClick={() => draw(i)}
              >
                {n}
              </button>
            ))}
          </div>
          <Link href={url(p)}>View fitting and drawing</Link>
        </article>
      </section>
      <section id="chapter3" className="duo dark">
        <img loading="lazy" src={pic(covers[group])} alt="Collection study" />
        <article>
          <small>04 / The collections</small>
          {groups.slice(0, 5).map((n, i) => (
            <a
              className="family"
              key={n}
              onFocus={() => g(i)}
              onMouseEnter={() => g(i)}
              href={'/collections?group=' + n}
            >
              {n}
              <ArrowRight />
            </a>
          ))}
          <Link href="/collections">All collections</Link>
        </article>
      </section>
      <section id="chapter4">
        <FinishStudy compact />
      </section>
      {[
        'The personal space.',
        'The spatial showroom.',
        'Designed for architecture.',
        'Discover Sanvera.',
      ].map((title, i) => (
        <section
          id={'chapter' + (5 + i)}
          key={title}
          className={'duo finale part' + i + ' ' + (i % 2 ? 'reverse' : 'dark')}
        >
          <img
            loading="lazy"
            style={{
              filter:
                i === 0
                  ? [
                      'none',
                      'sepia(.42) brightness(.86)',
                      'brightness(.52) sepia(.38)',
                    ][light]
                  : undefined,
            }}
            src={pic(
              [
                'room',
                ['arrival', 'ritual', 'stone'][space],
                ['garden', 'suite', 'kitchen'][project],
                'hand',
              ][i],
            )}
            alt={
              [
                'Bathroom concept with walnut vanity',
                'The teal pavilion',
                'Garden residence concept',
                'Design study',
              ][i]
            }
          />
          <article>
            <small>
              {pad(i + 6)} / {chapters[i + 5]}
            </small>
            <h2>{title}</h2>
            <p>
              {
                [
                  'Compose your space. Discover your ritual.',
                  'Move through the galleries at your own pace, or follow the guided route.',
                  'Explore selections for private homes, hospitality and shared spaces.',
                  'Each piece begins as a drawing of movement. The arc of a stream. The pause before a tap is turned.',
                ][i]
              }
            </p>
            {i < 3 && (
              <div className="options">
                {[
                  ['Daylight', 'Evening', 'Hotel'],
                  ['Bath', 'Mixer', 'Shower'],
                  ['Residence', 'Hotel', 'Public'],
                ][i].map((n, j) => (
                  <button
                    key={n}
                    aria-pressed={[light, space, project][i] === j}
                    onClick={() => [lightSet, spaceSet, projectSet][i](j)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
            <Link
              href={
                [
                  '/studio?light=' + [0, 1, 3][light],
                  '/showroom?zone=' + space,
                  '/projects?concept=' + [0, 1, 6][project],
                  '/about',
                ][i]
              }
            >
              {
                [
                  'Open Design Studio',
                  'Enter showroom',
                  'Explore project concepts',
                  'Our philosophy',
                ][i]
              }
            </Link>
            {i === 3 && <Link href="/contact">Project enquiry</Link>}
          </article>
        </section>
      ))}
    </>
  )
}
