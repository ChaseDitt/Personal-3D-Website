// Basic imports
import { Canvas } from '@react-three/fiber'
import { KeyboardControls, Loader } from '@react-three/drei'
import { AgXToneMapping, NoToneMapping } from 'three'

// File imports
import { keyMap } from './Objects/player/controls'
import { HoverLabel } from './HoverLabel/HoverLabel'
import { Experiance } from './Experiance'

const ACTIVE_EFFECTS = { TOON: true }

export default function App() {
  return (
    <KeyboardControls map={keyMap}>
      <Canvas shadows gl={{ toneMapping: ACTIVE_EFFECTS.TOON ? NoToneMapping : AgXToneMapping }} camera={{ position: [4,3,6], fov: 50}}>
        <color attach="background" args={['#8b9fc4']} /> // Set the background color of the canvas to the sky color that is seen through the window
        <Experiance />
      </Canvas>
      <HoverLabel />
      <Loader
        containerStyles={{ zIndex: 20000001, background: '#0d1117' }}
        barStyles={{ background: '#58a6ff' }}
        dataInterpolation={(p) => `Loading ${p.toFixed(0)}%`}
      />
    </KeyboardControls>
  )
}