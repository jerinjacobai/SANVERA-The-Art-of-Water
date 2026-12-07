import ReactDOM from 'react-dom/client'
import './index.css'
const root = ReactDOM.createRoot(document.getElementById('root')!)
const parts = location.pathname.split('/'),
  alias: Record<string, string> = {
    '1': 'monograph',
    '2': 'golden',
    '3': 'motion',
    'art-of-water': 'monograph',
    monograph: 'monograph',
    motion: 'motion',
    pavilion: 'golden',
    showroom: 'golden',
    hydrolab: 'hydro',
    lab: 'hydro',
  }
const legacy =
  parts[1] === 'experiences'
    ? parts[2]
    : !parts[1]
      ? alias[
          new URLSearchParams(location.search).get('exp') ||
            location.hash.slice(1)
        ]
      : parts[1] !== 'showroom' && alias[parts[1]]
if (legacy)
  import('./flagship/Legacy').then(({ default: Legacy }) =>
    root.render(<Legacy name={legacy} />),
  )
else
  import('./flagship/Shell').then(({ default: Shell }) =>
    root.render(<Shell />),
  )
