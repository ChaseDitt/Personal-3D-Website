// Objects
import { Spinner } from './Spinner'
import { Crate } from './Crate'

//Player
import { Player } from './Player'

//Cameras
import { DeskCamera } from './DeskCamera'

// Physics
import { Suspense, useRef } from 'react'
import { CuboidCollider, Physics, RigidBody } from '@react-three/rapier'

import type { Group } from 'three'

export function Experiance() {
    const model = useRef<Group>(null)

    return (
        <>
            <DeskCamera target={model} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[4, 6, 3]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />

            {/* Physics */}
            <Suspense>
                <Physics debug>
                    {/* Simple Objects */}
                    <RigidBody type="fixed" colliders={false}>
                        <mesh rotation-x={-Math.PI / 2} receiveShadow >
                            <planeGeometry args={[20, 20]} />
                            <meshStandardMaterial color="#3d5a40" />
                        </mesh>
                        <CuboidCollider args={[10, 0.5, 10]} position={[0, -0.5, 0]} />
                    </RigidBody>
                    <RigidBody colliders="ball" position={[-1.5, 10.5, 0]} restitution={0.7}>
                        <mesh  castShadow>
                            <sphereGeometry args={[0.5, 32, 16]} />
                            <meshStandardMaterial color="#0aa6fb" roughness={0.3} />
                        </mesh>
                    </RigidBody>

                    {/* Dedicated file objects */}
                    <Spinner />
                    <Player model={model}/>
                    <Crate position={[2, 1, 0]} />
                    <Crate position={[2, 2, 0.2]} />
                    <Crate position={[2, 3, -0.2]} />
                </Physics>
            </Suspense>
        </>
    )
}