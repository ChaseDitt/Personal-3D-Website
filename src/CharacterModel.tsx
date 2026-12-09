import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei' // This loads the file and gives its scene
import { Mesh } from 'three'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { character, FEET } from './characterConfig'

export function CharacterModel() {
    const { scene } = useGLTF(`${import.meta.env.BASE_URL}models/${character.file}`)
    const model = useMemo(() => {
        const copy = clone(scene)
        copy.traverse((object) => {
            if (object instanceof Mesh) {
                object.castShadow = true
            }
        })
        return copy
    }, [scene])

    return (
        <group position={[0, character.originHeight - FEET, 0]} rotation-y={character.yaw} scale={character.scale}>
            <primitive object={model}/>
        </group>
    )
}