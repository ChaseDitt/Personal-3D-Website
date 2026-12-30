// Basic imports
import { Suspense, useRef, type RefObject } from 'react'
import { CapsuleCollider, RigidBody, type RapierRigidBody, useRapier, CoefficientCombineRule } from '@react-three/rapier'
import { Vector3, type Group } from 'three'
import{ useFrame } from '@react-three/fiber'
import{ useKeyboardControls } from '@react-three/drei'

// File imports
import type { Control } from './controls.ts'
import { touch } from './touchInput.ts'
import { CharacterModel, type Motion } from './CharacterModel.tsx'
import { character, FEET } from './characterConfig.ts'

// Variables that are true constants
const START = { x: -2, y: FEET + 0.15, z: 3 }
const SPEED = 4
const ACCELERATION = 10 
const direction = new Vector3()
const JUMP_SPEED = 5
const TURNING = 12
const UP = new Vector3(0, 1, 0)

// Variables that are constants but the stuff inside said constants can change
const forward = new Vector3()
const right = new Vector3()

// Variables for when we use the Player function, props if you will
type PlayerProps = {
    model: RefObject<Group | null>
}

// Export Player function that is called in Experiance.tsx
export function Player({ model }: PlayerProps) {

    // References and state for the player's physics body, motion, and input
    const body = useRef<RapierRigidBody>(null!)
    const motion = useRef<Motion>({ speed: 0, grounded: true })
    const [, getKeys] = useKeyboardControls<Control>()
    const jumpWasDown = useRef(false)
    const { rapier, world } = useRapier()

    // Helper function to determine if the player is on the ground based off a raycast shooting downwards
    function onGround() {
        const { x, y, z } = body.current.translation()
        const ray = new rapier.Ray({ x, y, z }, { x: 0, y: -1, z: 0 })
        const hit = world.castRay(ray, FEET + 0.1, true, undefined, undefined, undefined, body.current)
        return hit !== null
    }

    // Update the player model each frame based on input and physics
    useFrame((state, delta) =>{

        // Get the current input state for movement and jumping, from the keyboard or the phone controls
        const { forward: ahead, back, left, right: toRight, jump: jumpKey } = getKeys()
        const jump = jumpKey || touch.jump

        if (!model.current || !body.current) return // If the model or physics body is not loaded yet, skip this frame

        // Get the forward direction of the camera and calculate the right direction for movement
        state.camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()
        right.crossVectors(forward, UP)
        direction
            .set(0, 0, 0)
            .addScaledVector(forward, Number(ahead) - Number(back) + touch.y)
            .addScaledVector(right, Number(toRight) - Number(left) + touch.x)

        // Calculate the final movement direction based on input and camera orientation
        // The longest it can be is 1, but it can be shorter so pushing the phone joystick a little walks slowly
        direction.clampLength(0, 1)

        // Apply movement based on the input direction and whether the player is on the ground
        if (jump && !jumpWasDown.current && onGround()) {
            body.current.applyImpulse({ x: 0, y: body.current.mass() * JUMP_SPEED, z: 0}, true)
        }
        jumpWasDown.current = jump // Update the jump state for the next frame

        // Rotate the player model to face the movement direction if there is any movement input
        if (direction.lengthSq() > 0) {
            const target = Math.atan2(direction.x, direction.z)
            const current = model.current.rotation.y
            const turn = Math.atan2(Math.sin(target - current), Math.cos(target - current))
            model.current.rotation.y = current + turn * (1 - Math.exp(-TURNING * delta))
        }
        
        // Smoothly blend the player's velocity towards the desired movement direction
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

        // Reset the player's position if they fall below a certain threshold
        if (body.current.translation().y < -10) {
            body.current.setTranslation(START, true)
            body.current.setLinvel({ x: 0, y: 0, z: 0 }, true)
        }

        // Update the motion state based on the player's current velocity and grounded status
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
                    <CharacterModel motion={motion}/>
                </Suspense>
            </group>
        </RigidBody>
    )
}