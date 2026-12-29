// Basic imports
import { useMemo, type ReactNode } from 'react'
import { useGLTF, useHelper } from '@react-three/drei'
import { RigidBody, type RigidBodyAutoCollider } from '@react-three/rapier'
import { PointLight, PointLightHelper, SpotLight, SpotLightHelper, type Light } from 'three'
import type { ThreeEvent } from '@react-three/fiber'

export const WORLD_URL = `${import.meta.env.BASE_URL}models/world.glb` // Reference to the blender model that has everything in it

// Variables that are true constants
const LIGHT_BOOST = 2 // Multiplier for light intensity

// Variables that are constants but the stuff inside said constants can change

// Variables for when we use the WorldItem function, props if you will
type WorldItemProps = {
    name: string  // Name that the object has in the blender model. If I change this in the blender file it needs to be updated here or it will crash                    
    collider?: RigidBodyAutoCollider  // Type of collider, cuboid by default but in cases where its complex it should be trimish 
    onClick?: (event: ThreeEvent<MouseEvent>) => void // What happens when the object is clicked
    children?: ReactNode             
}

// Render the specific object, used in World.tsx for basic objects that don't do anything, and then in their own file for complex things like the Computer, Gameboy, Clipboard, etc.
export function WorldItem({ name, collider = 'cuboid', onClick, children }: WorldItemProps) {
    const { scene } = useGLTF(WORLD_URL) // useGLTF takes the model reference and loads it as scene so we can extract objects from it


    const { source, object, spot, point } = useMemo(() => {
        const source = scene.getObjectByName(name)
        if (!source) throw new Error(`world.glb has no object named "${name}"`) // If I change an object name in blender, or have a typo it will crash

        // Clone the source object so we can manipulate it without affecting the original scene
        const object = source.clone()
        object.position.set(0, 0, 0)
        object.quaternion.identity()
        object.scale.set(1, 1, 1)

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

    // Render the object with its rigid body and any children passed to it
    // Colliders are specified when defined, but default to cuboid if not provided. That can cause issues with complex shapes, like room did
    return (
        <group position={source.position} quaternion={source.quaternion} scale={source.scale}>
            <RigidBody type="fixed" colliders={collider}>
                <primitive object={object} onClick={onClick} />
            </RigidBody>
            {children}
        </group>
    )
}


useGLTF.preload(WORLD_URL)
