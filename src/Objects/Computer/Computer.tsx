import { useRef } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { useControls } from 'leva'
import { readXyz, xyzSliders } from '../../levaSliders'
import GitHubPanel from './GithubPanel'

type ComputerProps = {
    onInteract: () => void
}

// Computer model constants
export const COMPUTER_LOCATION: [number, number, number] = [0, 0.4, -4]
export const COMPUTER_ROTATION: [number, number, number] = [0, -(90 * Math.PI / 180), 0]
export const COMPUTER_SCALE = 3

// Screen constants
export const SCREEN_SCALE = COMPUTER_SCALE * .87
export const SCREEN_POSITION: [number, number, number] = [COMPUTER_LOCATION[0], COMPUTER_LOCATION[1]+6.3, COMPUTER_LOCATION[2]+3]
export const SCREEN_SIZE = { width: 900, height: 720}

const DEG = Math.PI / 180

// Live sliders (Leva panel, dev only), shared by the computer and its screen so the screen follows the computer.
// The constants above are the defaults.
function useComputerControls() {
    const controls = useControls('Computer', {
        position: xyzSliders('position', COMPUTER_LOCATION),
        rotationY: { value: COMPUTER_ROTATION[1] / DEG, min: -180, max: 180, step: 1, label: 'rotation Y°' },
        scale: { value: COMPUTER_SCALE, min: 0.1, max: 10, step: 0.05 },
        'screen offset': xyzSliders('screenOffset', [
            SCREEN_POSITION[0] - COMPUTER_LOCATION[0],
            SCREEN_POSITION[1] - COMPUTER_LOCATION[1],
            SCREEN_POSITION[2] - COMPUTER_LOCATION[2],
        ], 5),
        screenScale: { value: SCREEN_SCALE / COMPUTER_SCALE, min: 0.1, max: 3, step: 0.01, label: 'screen scale' },
    })
    return {
        ...controls,
        position: readXyz(controls, 'position'),
        screenOffset: readXyz(controls, 'screenOffset'),
    }
}

export function Computer({ onInteract }: ComputerProps) {
    const ref = useRef<RapierRigidBody>(null)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/computer.glb`)
    const { position, rotationY, scale } = useComputerControls()

    function interact() {
        // Test debug console message
        onInteract()
    }

    return (
        // The key changes with the sliders, which rebuilds the physics collider at the new spot
        <RigidBody key={`${position}|${rotationY}|${scale}`} ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={position} scale={scale} rotation={[0, rotationY * DEG, 0]} receiveShadow={true} onClick={interact} />
        </RigidBody>
    )
}

export function ComputerScreen() {
    const { position, scale, screenOffset, screenScale } = useComputerControls()
    const screenPosition: [number, number, number] = [
        position[0] + screenOffset[0],
        position[1] + screenOffset[1],
        position[2] + screenOffset[2],
    ]

    return (
        <Html position={screenPosition} transform occlude distanceFactor={scale * screenScale}>
            <GitHubPanel />
        </Html>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/computer.glb`)