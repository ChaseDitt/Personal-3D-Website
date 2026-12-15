import { useRef } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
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

export function Computer({ onInteract }: ComputerProps) {
    const ref = useRef<RapierRigidBody>(null)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/computer.glb`)

    function interact() {
        // Test debug console message
        onInteract()
    }

    return (
        <RigidBody ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={COMPUTER_LOCATION} scale={COMPUTER_SCALE} rotation={COMPUTER_ROTATION} receiveShadow={true} onClick={interact} />
        </RigidBody>
    )
}

export function ComputerScreen() {
    return (
        <Html position={SCREEN_POSITION} transform occlude distanceFactor={SCREEN_SCALE}>
            <GitHubPanel />
        </Html>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/computer.glb`)