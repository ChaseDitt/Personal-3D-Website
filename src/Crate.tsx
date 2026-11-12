import { useRef } from 'react'
import { RigidBody, type RapierRigidBody, type RigidBodyProps } from '@react-three/rapier'

export function Crate(props: RigidBodyProps) {
    const body = useRef<RapierRigidBody>(null!)

    function jump() {
        body.current.applyImpulse({ x: 0, y: 2, z: 0}, true)
    }

    return (
        <RigidBody ref={body} friction={0.8} {...props}>
            <mesh castShadow onClick={jump}>
                <boxGeometry args={[0.6, 0.6, 0.6]} />
                <meshStandardMaterial color='pink' />
            </mesh>
        </RigidBody>
    )
}