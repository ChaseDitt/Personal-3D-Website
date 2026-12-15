import { type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { Vector3, type Object3D } from 'three'

// Where the camera sits from the cahracter: up and back, like someone seated at a desk.
const OFFSET = new Vector3(0, 10, 20)
const FOLLOW = 3 // how quickly it catches up with the character

const target = new Vector3()
const wanted = new Vector3()

type DeskCameraProps = {
    target: RefObject<Object3D | null>
}

export function DeskCamera({ target: follow }: DeskCameraProps) {
    useFrame((state, delta) => {
        // The character appears one the physics engine has loaded; until then theres nothing to follow.
        if (!follow.current) {
            return
        }
        follow.current.getWorldPosition(target)
        wanted.copy(target).add(OFFSET)
        state.camera.position.lerp(wanted, 1 - Math.exp(-FOLLOW * delta))
        // Always look the same way, along the offset, so the view never turns.
        state.camera.lookAt(
            state.camera.position.x - OFFSET.x,
            state.camera.position.y - OFFSET.y,
            state.camera.position.z - OFFSET.z,
        )
    })

    return <PerspectiveCamera makeDefault fov={35} position={[-2, 8, 12]} />
}