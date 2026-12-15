import { PerspectiveCamera } from '@react-three/drei'
import { COMPUTER_LOCATION, COMPUTER_ROTATION } from '../Objects/Computer/Computer'

const [x, y, z] = COMPUTER_LOCATION


// Where the camera sits from the cahracter: up and back, like someone seated at a desk.
export function ComputerCamera() {
    return <PerspectiveCamera makeDefault fov={50} position={[x, y + 6, z + 12]}/>
}