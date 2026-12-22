import { useMemo, useEffect, type RefObject, useRef } from 'react'
import { useAnimations, useGLTF, useTexture } from '@react-three/drei' // This loads the file and gives its scene
import { useFrame } from '@react-three/fiber'
import { Mesh, MeshStandardMaterial, Object3D, SRGBColorSpace } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { character, FEET } from './characterConfig'

// What the player is doing every frame (idle, walking, jumping)
export type Motion = {
    // Meters a second across the ground
    speed: number
    grounded: boolean
}

const BLEND = 8 // how quickly one animation hands over to another
const BLINK_Y = 0.92 // blink bone rests at ~1.031 and drops to ~0.842 when the eyes are shut

export type CharacterModelProps = {
    motion: RefObject<Motion>
}

export function CharacterModel({ motion }: CharacterModelProps) {
    const { scene, animations } = useGLTF(`${import.meta.env.BASE_URL}models/${character.file}`)

    // Eye textures and references for blinking
    const [eyeOpen, eyeClosed] = useTexture([
        `${import.meta.env.BASE_URL}textures/eyes/eye_01.png`,
        `${import.meta.env.BASE_URL}textures/eyes/eye_02.png`,
    ])

    const { model, eyeMat, blinkBone } = useMemo(() => {
        const copy = clone(scene)
        for (const tex of [eyeOpen, eyeClosed]) {
            tex.flipY = false
            tex.colorSpace = SRGBColorSpace
        }
        const eyeMat = new MeshStandardMaterial({
            map: eyeOpen,
            emissive: '#ff2f00',
            emissiveMap: eyeOpen,
            emissiveIntensity: 1.5,
            transparent: true,
            alphaTest: 0.1,
            toneMapped: false,
        })

        // The animated blink bone lives under 'rig' (GLTFLoader renames it Bone_1)
        let blinkBone: Object3D | undefined
        copy.getObjectByName('rig')?.traverse((obj) => {
            if (/^Bone(_\d+)?$/.test(obj.name)) blinkBone = obj
        })

        copy.traverse((object) => {
            if (object instanceof Mesh) {
                const isEye = object.name.startsWith('eye_01')
                object.castShadow = !isEye
                if (isEye) object.material = eyeMat
            }
        })
        return { model: copy, eyeMat, blinkBone: blinkBone as Object3D | undefined }
    }, [scene, eyeOpen, eyeClosed])

    const { actions } = useAnimations(animations, model)

    const blend = useRef({walk: 0, air: 0})

    useEffect(() => {
        const playing = [actions[character.animations.idle], actions[character.animations.walk], actions[character.animations.jump]]
        playing.forEach((action) => action?.reset().play())
        return () => playing.forEach((action) => action?.stop())
    }, [actions])

    useFrame((_state, delta) => {
        const idle = actions[character.animations.idle]
        const walk = actions[character.animations.walk]
        const air = actions[character.animations.jump]
        if (!idle || !walk || !air) { return }

        const { speed, grounded } = motion.current
        const ease = 1 - Math.exp(-BLEND * delta)
        const weights = blend.current
        weights.walk += (Math.min(speed / character.walkClipSpeed, 1) - weights.walk) * ease
        weights.air += ((grounded ? 0 : 1) - weights.air) * ease

        idle.setEffectiveWeight(1 - weights.walk - weights.air)
        walk.setEffectiveWeight(weights.walk)
        air.setEffectiveWeight(weights.air)

        //The feet keep pace with the ground: faster than the clip was made for plays it faster.
        walk.timeScale = Math.max(speed / character.walkClipSpeed, 0.5)
        
        if (blinkBone) {
            const nextTex = blinkBone.position.y < BLINK_Y ? eyeClosed : eyeOpen
            if (eyeMat.map !== nextTex) {
                eyeMat.map = nextTex
                eyeMat.emissiveMap = nextTex
            }
        }
    })

    return (
        <group position={[0, character.originHeight - FEET, 0]} rotation-y={character.yaw} scale={character.scale}>
            <primitive object={model} castShadow={true} />
        </group>
    )
}

