import { useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'

export function Desk() {
    const ref = useRef<RapierRigidBody>(null)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/desktop.glb`)

    return (
        <RigidBody ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={[0, -1.86, 0]} scale={25} receiveShadow={true} />
        </RigidBody>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/desktop.glb`)