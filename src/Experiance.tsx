// Basic imports
import { Suspense, useRef, useState, useEffect } from 'react'
import { Physics } from '@react-three/rapier'
import type { Group } from 'three'

// File imports
import { World } from './Objects/World/World'
import { Player } from './Objects/player/Player'
import { CameraRig, type View } from './Cameras/CameraRig'
import { WorldLighting } from './Objects/World/WorldLighting'

// Exported to App.tsx to render what the user sees on the canvas
export function Experiance() {
    const model = useRef<Group>(null) // Reference to the player's 3D model, used for camera targeting and other interactions
    const [view, setView] = useState<View>('desk') // The current camera view that is used in things like the CameraRig and probably other things in the future

    // A basic method that is the same for any view interaction so is defined here. Set the view back to default ('desk') when Escape is pressed
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') setView('desk')
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    // Return all the components that are rendered in the scene
    // CameraRig, lighting, world, and player components are all rendered here
    return (
        <>
            <CameraRig view={view} target={model} />

            <WorldLighting />

            <Suspense>
                <Physics>
                    {/* Set the position and rotation based on how it showed up in Blender */}
                    {/* TODO change how it shows in Blender so the rotation and scale aren't needed */}
                    <group position={[7.3, 0.62, -21.96]} rotation={[0, -Math.PI / 2, 0]} scale={3}>
                        <World view={view} onFocus={setView} />
                    </group>

                    <Player model={model}/>
                </Physics>
            </Suspense>
        </>
    )
}