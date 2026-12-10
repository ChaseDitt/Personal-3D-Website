// Objects
import { Spinner } from './Spinner'
import { Crate } from './Crate'
import { Desk } from './Desk'

//Player
import { Player } from './Player'

//Cameras
import { DeskCamera } from './DeskCamera'

// Physics
import { Suspense, useRef } from 'react'
import { CuboidCollider, Physics, RigidBody } from '@react-three/rapier'

import type { Group } from 'three'

//Lighting
import { WorldLighting } from './WorldLighting'

export function Experiance() {
    const model = useRef<Group>(null)

    return (
        <>
            <DeskCamera target={model} />
            <WorldLighting />

            {/* Physics */}
            <Suspense>
                <Physics>
                    {/* Simple Objects */}
                    <Desk /> 

                    {/* Dedicated file objects */}
                    <Player model={model}/>
                </Physics>
            </Suspense>
        </>
    )
}