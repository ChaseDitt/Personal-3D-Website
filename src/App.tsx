import { Canvas } from '@react-three/fiber'
import { KeyboardControls } from '@react-three/drei'
import { Leva } from 'leva'
import { keyMap } from './controls'
import { Experiance } from './Experiance'

export default function App() {
  return (
    <KeyboardControls map={keyMap}>
      {/* Slider panel for placing objects; only shows while running `npm run dev` */}
      <Leva hidden={!import.meta.env.DEV} collapsed />
      <Canvas shadows camera={{ position: [4,3,6], fov: 50}}>
        <color attach="background" args={['#1a0b20']} />
        <Experiance />
      </Canvas>
    </KeyboardControls>
  )
}