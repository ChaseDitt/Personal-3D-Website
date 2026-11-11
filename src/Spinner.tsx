import { useRef } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import type { Mesh } from 'three'

export function Spinner(props: ThreeElements['mesh']) {
    const box = useRef<Mesh>(null!)

    useFrame((_state, delta) => {
        box.current.rotation.y += delta
    })

    return (
        <mesh ref={box} castShadow {...props}>
            <boxGeometry />
            <meshStandardMaterial color="orange" />
        </mesh>
    )
}