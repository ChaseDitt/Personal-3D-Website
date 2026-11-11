import { Canvas } from '@react-three/fiber'
import { Experiance } from './Experiance'

export default function App() {
  return (
    <Canvas shadows camera={{ position: [4,3,6], fov: 50}}>
      <color attach="background" args={['#1a0b20']} />
      <Experiance />
    </Canvas>
  )
}