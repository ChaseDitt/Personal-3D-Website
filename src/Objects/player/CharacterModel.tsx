// Basic imports
import { useMemo, useEffect, type RefObject, useRef } from 'react'
import { useAnimations, useGLTF, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Mesh, MeshStandardMaterial, MeshToonMaterial, SRGBColorSpace } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

// File imports
import { character, FEET } from './characterConfig'
import { applyToon, toToon } from '../../Effects/toon'
import { applyOutline } from '../../Effects/outline'

// Motion type for character animation blending and grounded state.
export type Motion = {
    speed: number
    grounded: boolean
}

// Variables that are true constants
const ACTIVE_EFFECTS = { TOON: true, OUTLINE: true } // The mesh effects that are currently active
const BLEND = 8
const BLINK_LENGTH = 0.5
const BLINK_GAP_MIN = 2
const BLINK_GAP_MAX = 6

// Variables that are constants but the stuff inside said constants can change
const nextBlinkGap = () => BLINK_GAP_MIN + Math.random() * (BLINK_GAP_MAX - BLINK_GAP_MIN)

// Variables for when we use the CharacterModel function, props if you will
export type CharacterModelProps = {
    motion: RefObject<Motion>
}

// Export function that is called in player.tsx
export function CharacterModel({ motion }: CharacterModelProps) {

    // Load the model and animations for the character
    const { scene, animations } = useGLTF(`${import.meta.env.BASE_URL}models/${character.file}`)
    const [eyeOpen, eyeClosed] = useTexture([
        `${import.meta.env.BASE_URL}textures/eyes/eye_01.png`,
        `${import.meta.env.BASE_URL}textures/eyes/eye_02.png`,
    ])

    // Set up the textures for the character's eyes and create the eye material
    // useMemo makes it so this only happens once and not in every rerender (unless something changes and it needs to reload)
    const { model, eyeMat } = useMemo(() => {
        const copy = clone(scene)


        for (const tex of [eyeOpen, eyeClosed]) {
            tex.colorSpace = SRGBColorSpace // Ensure the texture is interpreted in the correct color space for accurate rendering
        }

        // Set the material for the eyes
        const eyeStandard = new MeshStandardMaterial({
            map: eyeOpen, // Start with the eyes open
            emissive: '#ff2f00',
            emissiveMap: eyeOpen,
            emissiveIntensity: 3,
            transparent: true,
            alphaTest: 0.1,
            toneMapped: false,
        })

        const eyeMat = (ACTIVE_EFFECTS.TOON ? toToon(eyeStandard) : eyeStandard) as MeshStandardMaterial | MeshToonMaterial

        // Prevent the eye material from being affected by shadows and assign it to the eye meshes
        copy.traverse((object) => {
            if (object instanceof Mesh) {
                const isEye = object.name.startsWith('eye_01')
                object.castShadow = !isEye
                if (isEye) object.material = eyeMat
            }
        })

        // Effects 
        if (ACTIVE_EFFECTS.TOON) applyToon(copy) // Apply toon shading to the character model if the effect is active
        if (ACTIVE_EFFECTS.OUTLINE) applyOutline(copy)

        return { model: copy, eyeMat }
    }, [scene, eyeOpen, eyeClosed])

    // Function constants that contents change
    const { actions } = useAnimations(animations, model) // Connect the animations to the model
    const blend = useRef({walk: 0, jump: 0}) // The current blend weights
    const blink = useRef({ timer: nextBlinkGap(), shut: false }) // constants to track time of blinking and if the blinking is currently happening

    // Play the animations, all of them play at once and the blend weights will determine their influence
    useEffect(() => {
        const playing = [actions[character.animations.idle], actions[character.animations.walk], actions[character.animations.jump]]
        playing.forEach((action) => action?.reset().play())
        return () => playing.forEach((action) => action?.stop())
    }, [actions])

    // Update the character's animations and eye blinking every frame
    useFrame((_state, delta) => {
        // Get the current eye blinking state and update the timer
        const eyes = blink.current
        eyes.timer -= delta
        if (eyes.timer <= 0) {
            eyes.shut = !eyes.shut
            eyes.timer = eyes.shut ? BLINK_LENGTH : nextBlinkGap()
            const tex = eyes.shut ? eyeClosed : eyeOpen
            eyeMat.map = tex
            eyeMat.emissiveMap = tex
        }

        // Get the animation actions for idle, walk, and jump and return if they dont exist
        const idle = actions[character.animations.idle]
        const walk = actions[character.animations.walk]
        const jump = actions[character.animations.jump]
        if (!idle || !walk || !jump) { return }

        const { speed, grounded } = motion.current // Get how fast the character is moving and if they are on the ground
        const ease = 1 - Math.exp(-BLEND * delta) // Same as t in CameraRig, the smoothness of the transition depending on the speed and the frame delta time
        const weights = blend.current // Get the current blend weights
       
        // Set the weights of the walk and jump animations based on the character's speed and grounded state
        weights.walk += (Math.min(speed / character.walkClipSpeed, 1) - weights.walk) * ease
        weights.jump += ((grounded ? 0 : 1) - weights.jump) * ease
        idle.setEffectiveWeight(1 - weights.walk - weights.jump)
        walk.setEffectiveWeight(weights.walk)
        jump.setEffectiveWeight(weights.jump)

        // Set the speed of the walk animation based on the character's speed
        walk.timeScale = Math.max(speed / character.walkClipSpeed, 0.5)
    })

    return (
        <group position={[0, character.originHeight - FEET, 0]} rotation-y={character.yaw} scale={character.scale}>
            <primitive object={model} castShadow={true} />
        </group>
    )
}

