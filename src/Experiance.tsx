// Objects
import { Desk } from './Desk'
import { Robot } from './Objects/Robot/Robot'
import { Computer, ComputerScreen } from './Objects/Computer/Computer'

//Player
import { Player } from './Player'

//Cameras
import { DeskCamera } from './Cameras/DeskCamera'
import { ComputerCamera } from './Cameras/ComputerCamera'

// Physics
import { Suspense, useRef, useState, useEffect } from 'react'
import { Physics } from '@react-three/rapier'

import type { Group } from 'three'

//Lighting
import { WorldLighting } from './WorldLighting'

export function Experiance() {
    const model = useRef<Group>(null)
    const [view, setView] = useState<'desk' | 'computer'>('desk')

    // Escape returns to the desk camera from any other view
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') setView('desk')
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    return (
        <>
            {view === 'desk' ? <DeskCamera target={model} /> : <ComputerCamera />}

            <WorldLighting />

            {/* Physics */}
            <Suspense>
                <Physics>
                    {/* Simple Objects */}
                    <Desk /> 

                    {/* Dedicated file objects */}
                    <Player model={model}/>
                    <Robot />
                    <Computer onInteract={() => setView('computer')} />
                    <ComputerScreen />
                    {/* {view === 'computer' && <ComputerScreen />}  ----- If i want to just render the screen when zoomed into it*/}
                </Physics>
            </Suspense>
        </>
    )
}