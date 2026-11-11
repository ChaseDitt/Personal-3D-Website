import { OrbitControls } from "@react-three/drei" // Controls to help move around while making this shi
import { Spinner } from './Spinner'

export function Experiance() {
    return (
        <>
            <OrbitControls makeDefault />
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 6, 3]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />

            <Spinner position={[1.5, 0.5, 0]} />
        </>
    )
}