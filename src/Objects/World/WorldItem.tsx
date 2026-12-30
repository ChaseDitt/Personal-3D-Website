// Basic imports
import { useEffect, useMemo, type ReactNode } from 'react'
import { useGLTF, useHelper } from '@react-three/drei'
import { RigidBody, type RigidBodyAutoCollider } from '@react-three/rapier'
import { Mesh, PointLight, PointLightHelper, SpotLight, SpotLightHelper, type Light } from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { applyToon} from '../../Effects/toon'
import { applyOutline } from '../../Effects/outline'
import { showLabel, hideLabel } from '../../HoverLabel/labelStore'

export const WORLD_URL = `${import.meta.env.BASE_URL}models/world-webp.glb` // Reference to the blender model that has everything in it

// Variables that are true constants
const ACTIVE_EFFECTS = { TOON: true, OUTLINE: true } // The mesh effects that are currently active
const LIGHT_BOOST = ACTIVE_EFFECTS.TOON ? 1.5 : 2 // Multiplier for light intensity

// Variables that are constants but the stuff inside said constants can change

// Variables for when we use the WorldItem function, props if you will
type WorldItemProps = {
    name: string  // Name that the object has in the blender model. If I change this in the blender file it needs to be updated here or it will crash                    
    collider?: RigidBodyAutoCollider  // Type of collider, cuboid by default but in cases where its complex it should be trimish 
    onClick?: (event: ThreeEvent<MouseEvent>) => void // What happens when the object is clicked
    label?: string // Text shown next to the cursor while hovering the object. Nothing is shown if its left out
    children?: ReactNode             
}

// Render the specific object, used in World.tsx for basic objects that don't do anything, and then in their own file for complex things like the Computer, Gameboy, Clipboard, etc.
export function WorldItem({ name, collider = 'cuboid', onClick, label, children }: WorldItemProps) {
    const { scene } = useGLTF(WORLD_URL) // useGLTF takes the model reference and loads it as scene so we can extract objects from it


    const { source, object, spot, point } = useMemo(() => {
        const source = scene.getObjectByName(name)
        if (!source) throw new Error(`world.glb has no object named "${name}"`) // If I change an object name in blender, or have a typo it will crash

        // Clone the source object so we can manipulate it without affecting the original scene
        const object = source.clone()
        object.position.set(0, 0, 0)
        object.quaternion.identity()
        object.scale.set(1, 1, 1)

        // Effects - In the future I want to either mix and match or just use different effects here
        if (ACTIVE_EFFECTS.TOON) applyToon(object) // Apply toon shading to the cloned object if the effect is active

        // The room and window surround everything, so they'd block the main light
        const surrounds = name === 'room' || name === 'window'
        object.traverse((child) => {
            if (!(child instanceof Mesh)) return
            child.castShadow = !surrounds
            child.receiveShadow = true
        })
        if (ACTIVE_EFFECTS.OUTLINE && !['coffee'].includes(name)) applyOutline(object) // Skip the outline for these objects

        // Collect all spot and point lights within the object for later use
        const spots: SpotLight[] = []
        const points: PointLight[] = []
        object.traverse((child) => {
            if ((child as Light).isLight) (child as Light).intensity *= LIGHT_BOOST // If its a light object, boost its intensity by the LIGHT_BOOST multiplier
            if (child instanceof SpotLight) {
                child.add(child.target)
                spots.push(child)
            }
            if (child instanceof PointLight) points.push(child)
        })

        return { source, object, spot: { current: spots[0] ?? null }, point: { current: points[0] ?? null } }
    }, [scene, name])

    // Hide the label if it changes or goes away while the cursor is still on the object, like when you click to zoom in
    useEffect(() => {
        if (!label) return
        return () => hideLabel(label)
    }, [label])

    // Only the closest object under the cursor should show its label, so stop the event from reaching the ones behind it
    const hover = label ? {
        onPointerMove: (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation()
            showLabel(label)
        },
        onPointerOut: () => hideLabel(label),
    } : {}

    // Render the object with its rigid body and any children passed to it
    // Colliders are specified when defined, but default to cuboid if not provided. That can cause issues with complex shapes, like room did
    return (
        <group position={source.position} quaternion={source.quaternion} scale={source.scale}>
            <RigidBody type="fixed" colliders={collider}>
                <primitive object={object} onClick={onClick} {...hover} />
            </RigidBody>
            {children}
        </group>
    )
}


useGLTF.preload(WORLD_URL)
