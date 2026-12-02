import { Canvas } from '@react-three/fiber'
import { KeyboardControls } from '@react-three/drei'
import { keyMap } from './controls'
import { Experiance } from './Experiance'

export default function App() {
  return (
    <KeyboardControls map={keyMap}>
      <Canvas shadows camera={{ position: [4,3,6], fov: 50}}>
        <color attach="background" args={['#1a0b20']} />
        <Experiance />
      </Canvas>
    </KeyboardControls>
  )
}