import { useRef, useMemo } from 'react'
import { useGLTF, useTexture } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { useControls } from 'leva'
import { readXyz, xyzSliders } from './levaSliders'

export function Desk() {
    const ref = useRef<RapierRigidBody>(null)
    const wood = useTexture(`${import.meta.env.BASE_URL}textures/basic/desk_wood.jpg`)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/desktop.glb`)

    // Use a new wood texture cause the one from ikea is too low resolution
    useMemo(() => {
        wood.flipY = false               // glTF models expect textures not flipped
        wood.colorSpace = SRGBColorSpace // it's a color image, so keep the colors from looking washed out
        scene.traverse((obj) => {
            if (obj instanceof Mesh) {
                const mat = (obj.material as MeshStandardMaterial).clone()
                mat.map = wood
                obj.material = mat
            }
        })
    }, [scene, wood])

    // Live sliders (Leva panel, dev only). The values here are the defaults.
    const controls = useControls('Desk', {
        position: xyzSliders('position', [0, -1.86, 0]),
        scale: { value: 25, min: 1, max: 50, step: 0.1 },
    })
    const position = readXyz(controls, 'position')
    const { scale } = controls

    return (
        // The key changes with the sliders, which rebuilds the physics collider at the new spot
        <RigidBody key={`${position}|${scale}`} ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={position} scale={scale} receiveShadow={true} />
        </RigidBody>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/desktop.glb`)