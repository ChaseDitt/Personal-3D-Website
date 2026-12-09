import { Suspense, useRef, type RefObject } from 'react'
import { CapsuleCollider, RigidBody, type RapierRigidBody, useRapier, CoefficientCombineRule } from '@react-three/rapier'
import { Vector3, type Group } from 'three'

// Control Imports
import{ useFrame } from '@react-three/fiber'
import{ useKeyboardControls } from '@react-three/drei'
import type { Control } from './controls'

// Model Imports
import { CharacterModel, type Motion } from './CharacterModel.tsx'
import { character, FEET } from './characterConfig'


// Player movement constants
const START = { x: -2, y: FEET + 0.15, z: 3 }
const SPEED = 4 // meters a second
const ACCELERATION = 10 
const direction = new Vector3()
const JUMP_SPEED = 5
const TURNING = 12 // How quickly the player model turns to face where they are going
const UP = new Vector3(0, 1, 0)
const forward = new Vector3()
const right = new Vector3()

type PlayerProps = {
    model: RefObject<Group | null> // The group holding the character's meshes, which the camera follows.
}

export function Player({ model }: PlayerProps) {
    const body = useRef<RapierRigidBody>(null!)
    const motion = useRef<Motion>({ speed: 0, grounded: true })
    const [, getKeys] = useKeyboardControls<Control>()
    const jumpWasDown = useRef(false)
    const { rapier, world } = useRapier()

    // Ray cast to the ground to determine if the player is grounded
    function onGround() {
        const { x, y, z } = body.current.translation()
        const ray = new rapier.Ray({ x, y, z }, { x: 0, y: -1, z: 0 })
        const hit = world.castRay(ray, FEET + 0.1, true, undefined, undefined, undefined, body.current)
        return hit !== null
    }

    useFrame((state, delta) =>{
        const { forward: ahead, back, left, right: toRight, jump } = getKeys()

        if (!model.current) return

        // Forward is wherever the camera faces, flattened onto the ground; right is square to it.
        state.camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()
        right.crossVectors(forward, UP)
        direction
            .set(0, 0, 0)
            .addScaledVector(forward, Number(ahead) - Number(back))
            .addScaledVector(right, Number(toRight) - Number(left))
        if (direction.lengthSq() > 0) {
            direction.normalize()
        }

        // Player jumpin
        if (jump && !jumpWasDown.current && onGround()) {
            body.current.applyImpulse({ x: 0, y: body.current.mass() * JUMP_SPEED, z: 0}, true)
        }
        jumpWasDown.current = jump

        // Turn the model to face where the player is going
        if (direction.lengthSq() > 0) {
            const target = Math.atan2(direction.x, direction.z)
            const current = model.current.rotation.y
            const turn = Math.atan2(Math.sin(target - current), Math.cos(target - current))
            model.current.rotation.y = current + turn * (1 - Math.exp(-TURNING * delta))
        }
        
        // Ease the sideways speed toward the target, and leave the vertical speed to gravity.
        const velocity = body.current.linvel()
        const blend = 1 - Math.exp(-ACCELERATION * delta)
        body.current.setLinvel(
            {
                x: velocity.x + (direction.x * SPEED - velocity.x) * blend,
                y: velocity.y,
                z: velocity.z + (direction.z * SPEED - velocity.z) * blend,
            },
            true,
        )

        // Fell off the world: put it back.
        if (body.current.translation().y < -10) {
            body.current.setTranslation(START, true)
            body.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
        }

        // Tell the animations how fast the character is going, and whether the character is grounded.
        const moving = body.current.linvel()
        motion.current.speed = Math.hypot(moving.x, moving.z)
        motion.current.grounded = onGround()
    })

    return (
        <RigidBody ref={body} colliders={false} lockRotations position={[START.x, START.y, START.z]}>
            <CapsuleCollider 
                args={[character.capsuleHalfHeight, character.capsuleRadius]} 
                friction={0} 
                frictionCombineRule={CoefficientCombineRule.Min}
            />
            <group ref={model}>
                <Suspense fallback={null}>
                    <CharacterModel motion={motion} />
                </Suspense>
            </group>
        </RigidBody>
    )
}