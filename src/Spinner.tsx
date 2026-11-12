import { useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Euler, Quaternion } from 'three'

const turn = new Euler()
const rotation = new Quaternion()

export function Spinner() {
    const body = useRef<RapierRigidBody>(null!)

    useFrame((state) => {
        turn.set(0, state.clock.elapsedTime * 0.8, 0)
        body.current.setNextKinematicRotation(rotation.setFromEuler(turn))
    })

    return (
        <RigidBody ref={body} type="kinematicPosition" position={[0, 0.2, 0]}>
            <mesh castShadow >
                <boxGeometry args={[0.3, 0.4, 6]}/>
                <meshStandardMaterial color="orange" />
            </mesh>
        </RigidBody>
    )
}