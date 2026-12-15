import { useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'

export function Robot() {
    const ref = useRef<RapierRigidBody>(null)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/robot.glb`)

    function interact() {
        // Test debug console message
        console.log('Robot clicked')
    }

    return (
        <RigidBody ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={[-5, 0.5, -1.5]} rotation={[0, -(75 * Math.PI / 180), 0]} scale={.25} receiveShadow={true} onClick={interact}/>
        </RigidBody>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/robot.glb`)