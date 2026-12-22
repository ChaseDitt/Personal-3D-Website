import { useRef, useState } from 'react'
import { Html, useGLTF } from '@react-three/drei'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { useControls } from 'leva'
import { readXyz, xyzSliders } from '../../levaSliders'
import { Demo } from './DialogueBox'

const DEG = Math.PI / 180

export function Robot() {
    const ref = useRef<RapierRigidBody>(null)
    const [showDialogue, setShowDialogue] = useState(false)
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/robot.glb`)

    // Live sliders (Leva panel, dev only). The values here are the defaults.
    const controls = useControls('Robot', {
        position: xyzSliders('position', [-5, 0.5, -1.5]),
        rotationY: { value: -75, min: -180, max: 180, step: 1, label: 'rotation Y°' },
        scale: { value: 0.25, min: 0.05, max: 2, step: 0.01 },
        dialogueHeight: { value: 1.5, min: 0, max: 5, step: 0.05, label: 'bubble height' },
    })
    const position = readXyz(controls, 'position')
    const { rotationY, scale, dialogueHeight } = controls

    function interact() {
        setShowDialogue(true)
    }

    return (
        // The key changes with the sliders, which rebuilds the physics collider at the new spot
        <RigidBody key={`${position}|${rotationY}|${scale}`} ref={ref} type="fixed" colliders="cuboid">
            <primitive object={scene} position={position} rotation={[0, rotationY * DEG, 0]} scale={scale} receiveShadow={true} onClick={interact}/>
            {showDialogue && (
                <Html position={[position[0], position[1] + dialogueHeight, position[2]]} center>
                    <Demo />
                </Html>
            )}
        </RigidBody>
    )
}

// This ensures the model is downloaded first and fast, for objects we dont interact with immediatily we dont need to do this with type shi
useGLTF.preload(`${import.meta.env.BASE_URL}models/robot.glb`)