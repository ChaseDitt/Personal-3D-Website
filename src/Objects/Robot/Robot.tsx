import { useRef, useState } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Demo } from './DialogueBox'

export function Robot() {
    const ref = useRef<RapierRigidBody>(null)
    const [showDialogue, setShowDialogue] = useState(false)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/robot.glb`)

    function interact() {
        setShowDialogue(true)
    }

    return (
        <RigidBody ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={[-5, 0.5, -1.5]} rotation={[0, -(75 * Math.PI / 180), 0]} scale={.25} receiveShadow={true} onClick={interact}/>
            {showDialogue && (
                <Html position={[-5, 2, -1.5]} center>
                    <Demo />
                </Html>
            )}
        </RigidBody>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/robot.glb`)