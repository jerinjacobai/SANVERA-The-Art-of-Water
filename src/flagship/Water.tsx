import { useId, useState, useEffect, useRef } from 'react'
import { Droplets } from 'lucide-react'
import { pic } from './common'
// Coordinates are registered to the supplied photographs, in thousandths of the frame.
const shots = [
  ['ritual', 650, 427, 383, 814],
  ['stone', 707, 292, 145, 984],
  ['basin', 667, 357, 380, 859],
  ['arrival', 563, 492, 374, 479],
] as const
export function Water({
  index = 0,
  start = false,
}: {
  index?: number
  start?: boolean
}) {
  const [on, set] = useState(start),
    id = useId().replace(/:/g, ''),
    [photo, h, x, y, end] = shots[index],
    rain = index === 1,
    tx = index === 3 ? x + 40 : x
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => {
      const width = Math.min(
        1000,
        (h * el.clientWidth) / Math.max(1, el.clientHeight),
      )
      const center = [365, 300, 410, 555][index]
      el.setAttribute(
        'viewBox',
        [
          Math.min(1000 - width, Math.max(0, center - width / 2)),
          0,
          width,
          h,
        ].join(' '),
      )
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [index, h])
  return (
    <div className={'water shot' + index}>
      <svg
        ref={ref}
        viewBox={'0 0 1000 ' + h}
        preserveAspectRatio="xMidYMid slice"
        role="group"
        aria-label={
          [
            'Series 661 at the basin',
            'Concealed rain shower',
            'Water on stone',
            'Bath filling concept',
          ][index] + (on ? ', water on' : ', water off')
        }
      >
        <image href={pic(photo)} width="1000" height={h} />
        <defs>
          <linearGradient
            id={id}
            gradientUnits="userSpaceOnUse"
            x1={x - 8}
            x2={x + 8}
            spreadMethod="reflect"
          >
            <stop stopColor="white" stopOpacity=".7" />
            <stop offset=".22" stopColor="#98bfc4" stopOpacity=".14" />
            <stop offset=".6" stopColor="#21383c" stopOpacity=".35" />
            <stop offset=".86" stopColor="white" stopOpacity=".85" />
            <stop offset="1" stopColor="#b4d4dc" stopOpacity=".26" />
          </linearGradient>
        </defs>
        {on && (
          <g transform={'scale(1 ' + h / 1000 + ')'}>
            {rain ? (
              Array.from({ length: 38 }, (_, i) => (
                <path
                  className="rain"
                  key={i}
                  d={
                    'M' +
                    (x - 49 + i * 2.65) +
                    ' ' +
                    y +
                    ' l' +
                    (i - 19) * 1.2 +
                    ' ' +
                    (end - y)
                  }
                  stroke="white"
                  strokeWidth={i % 3 ? 1 : 1.7}
                  opacity={0.23 + (i % 6) * 0.07}
                  strokeDasharray={20 + (i % 7) * 9 + ' 5 2 4'}
                  style={{ animationDelay: -i * 0.17 + 's' }}
                />
              ))
            ) : (
              <>
                <path
                  d={
                    index === 3
                      ? 'M492 374 Q532 388 532 479'
                      : 'M' + x + ' ' + y + ' V' + end
                  }
                  stroke={'url(#' + id + ')'}
                  fill="none"
                  strokeWidth="16"
                />
                <path
                  className="rain"
                  d={
                    index === 3
                      ? 'M493 374 Q533 388 533 479'
                      : 'M' + (x + 3) + ' ' + y + ' V' + end
                  }
                  stroke="white"
                  opacity=".48"
                  strokeDasharray="17 12 3 9"
                  fill="none"
                />
              </>
            )}
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                className="ripple"
                cx={tx}
                cy={end}
                rx={rain ? 65 : 40}
                ry="12"
                fill="none"
                stroke="white"
                strokeWidth="1.5"
                style={{ animationDelay: -i * 0.78 + 's' }}
              />
            ))}
          </g>
        )}
        {index === 0 && (
          <g
            role="button"
            aria-label="Operate mixer handle"
            aria-pressed={on}
            tabIndex={0}
            onKeyDown={(e) => {
              if (['Enter', ' '].includes(e.key)) {
                e.preventDefault()
                set(!on)
              }
            }}
            onClick={() => set(!on)}
            style={{ cursor: 'pointer' }}
          >
            <circle cx="286" cy="132" r="37" fill="#0003" stroke="#fff9" />
            <path
              d="M276 132h20m-10 -10v20"
              stroke="white"
              style={{
                transformOrigin: '286px 132px',
                transform: on ? 'rotate(45deg)' : 'none',
                transition: '.3s',
              }}
            />
          </g>
        )}
      </svg>
      <button
        className="waterButton"
        aria-pressed={on}
        onClick={() => set(!on)}
      >
        <Droplets />
        {on ? 'Turn water off' : 'Turn water on'}
      </button>
    </div>
  )
}
