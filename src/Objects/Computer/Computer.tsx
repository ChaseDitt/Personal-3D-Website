// Basic imports
import { Html } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import { Vector3, type Group } from 'three'

// File imports
import { WorldItem } from '../World/WorldItem'
import GitHubPanel from './GithubPanel'

// Variables for when we use the ComputerScreen function, props if you will
type ComputerProps = {
    onInteract: () => void
}

// Variables that are constants but the stuff inside said constants can change
export const computerScreen = new Vector3()

// Variables that are true constants
export const COMPUTER_POSITION = new Vector3()
export const SCREEN_SIZE = { width: 900, height: 720}

// Export function that is called in World.tsx to render the computer object
export function Computer({ onInteract }: ComputerProps) {
    return (
        <WorldItem name="computer" onClick={onInteract}>
            <ComputerScreen />
        </WorldItem>
    )
}

// Render the computer screen, including the GitHub panel inside it, call this in the Computer function
function ComputerScreen() {

    // Get the location of the computer model in the 3D world
    const anchor = useRef<Group>(null)
    useEffect(() => {
        anchor.current?.getWorldPosition(computerScreen)
    }, [])

    return (
        <group ref={anchor} position={[1, 2.1, 0]}>
            <Html rotation={[0, Math.PI / 2, 0]} transform occlude distanceFactor={0.87}>
                <GitHubPanel />
            </Html>
        </group>
    )
}
