import { useState } from 'react'
import { App } from '../App'
import { ExperienceMonograph } from '../components/experiences/ExperienceMonograph'
import { ExperienceMotion } from '../components/experiences/ExperienceMotion'
import { ExperienceHydroLab } from '../components/experiences/ExperienceHydroLab'
import { ProductViewerModal } from '../components/three/ProductViewerModal'
import type { CollectionItem } from '../types'
export default function Legacy({ name }: { name: string }) {
  const [item, set] = useState<CollectionItem | null>(null)
  const enquiry = () => location.assign('/contact')
  return (
    <>
      <a
        style={{
          position: 'fixed',
          bottom: 12,
          left: 12,
          zIndex: 10001,
          background: '#003f42',
          color: 'white',
          padding: 10,
          fontSize: 12,
        }}
        href="/experiences"
      >
        ← Demo archive
      </a>
      {name === 'monograph' ? (
        <>
          <ExperienceMonograph onSelectProduct={set} />
          <ProductViewerModal
            item={item}
            onClose={() => set(null)}
            onOpenEnquiry={enquiry}
          />
        </>
      ) : name === 'motion' ? (
        <ExperienceMotion onOpenEnquiry={enquiry} />
      ) : name === 'hydro' ? (
        <ExperienceHydroLab onOpenEnquiry={enquiry} />
      ) : (
        <App />
      )}
    </>
  )
}
