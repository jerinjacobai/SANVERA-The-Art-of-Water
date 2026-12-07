import { Component, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer } from '@react-three/drei'
import { ProductModel } from '../components/three/ProductModel'
import { StudioLighting } from '../components/three/StudioLighting'
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  componentDidCatch() {
    this.props.fail()
  }
  render() {
    return this.props.children
  }
}
export default function Orbit({
  index,
  fail,
}: {
  index: number
  fail: () => void
}) {
  const [on, set] = useState(false)
  return (
    <div className="water">
      <Boundary fail={fail}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={on ? 'always' : 'demand'}
          camera={{ position: [2.5, 1.6, 4], fov: 38 }}
          onCreated={({ gl }) =>
            gl.domElement.addEventListener('webglcontextlost', fail, {
              once: true,
            })
          }
        >
          <color attach="background" args={['#213839']} />
          <StudioLighting />
          <Environment resolution={128}>
            <Lightformer
              position={[0, 4, 0]}
              rotation-x={Math.PI / 2}
              scale={6}
              intensity={4}
            />
            <Lightformer
              position={[-3, 1, 0]}
              rotation-y={Math.PI / 2}
              scale={[2, 7, 1]}
              intensity={3}
            />
          </Environment>
          <ProductModel
            category={
              ['faucets_mixers', 'showers', 'basins', 'bathtubs'][index]
            }
            finish="polished_chrome"
            waterActive={on}
          />
          <OrbitControls
            enablePan={false}
            minDistance={1}
            maxDistance={9}
            maxPolarAngle={1.65}
          />
        </Canvas>
      </Boundary>
      <button
        className="waterButton"
        aria-pressed={on}
        onClick={() => set(!on)}
      >
        Turn water {on ? 'off' : 'on'}
      </button>
    </div>
  )
}
