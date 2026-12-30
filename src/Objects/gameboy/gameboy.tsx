// Basic imports
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Center, Html, PerspectiveCamera, RenderTexture, Resize, useGLTF } from '@react-three/drei'
import { Vector3, type Group } from 'three'

// File imports
import { WorldItem } from '../World/WorldItem'
import './gameboy.css'

// Get all models from the showcase directory. Its in src instead of public the import.meta.glob is used with eager loading to get the URLs directly
const MODELS = Object.values(
    import.meta.glob<string>('../../assets/showcase/*.glb', { eager: true, query: '?url', import: 'default' }),
)

MODELS.forEach((url) => useGLTF.preload(url)) // Ensure the showcase models preload so looking at them doesn't trigger the loading animation again

// Location of the gameboy in the 3D world, including the view and offset for the camera
export const gameboyScreen = new Vector3()

// Variables that are true constants
const SCREEN = { size: 1.58, height: 0.9 }

// Variables for when we use the Gameboy function, props if you will
type GameboyProps = {
    label?: string // Hover text
    active: boolean
    onInteract: () => void
}

// Export function that is called in World.tsx
export function Gameboy({ label, active, onInteract }: GameboyProps) {
    const [index, setIndex] = useState(0) // The index and setter of the current index through the model directory

    // Function that moves the index and changes the model
    function click(e: ThreeEvent<MouseEvent>) {
        e.stopPropagation()
        if (active) setIndex((i) => (i + 1) % MODELS.length)
        else onInteract()
    }

    // Return all the different models including the screen
    return (
        <>
            <WorldItem name="gameboy_screen" label={label} onClick={click}>
                <Screen url={MODELS[index]} label={`${index + 1} / ${MODELS.length}`} active={active} />
            </WorldItem>
            <WorldItem name="gameboy_base" label={label} collider="hull" onClick={click} />
            <WorldItem name="gameboy_hinge" label={label} onClick={click} />
        </>
    )
}

function Screen({ url, label, active }: { url: string; label: string; active: boolean }) {
    
    // Get the location of the screen in the world to set the rendered screen on it
    const anchor = useRef<Group>(null)
    useEffect(() => {
        anchor.current?.getWorldPosition(gameboyScreen)
    }, [])


    return (
        <group ref={anchor} position={[0, SCREEN.height, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh>
                <planeGeometry args={[SCREEN.size, SCREEN.size]} />
                <meshBasicMaterial toneMapped={false}>
                    <RenderTexture attach="map">
                        <PerspectiveCamera makeDefault manual aspect={1} position={[0, 0, 3]} />
                        <color attach="background" args={['#1d2b2a']} />
                        <ambientLight intensity={1} />
                        <directionalLight position={[3, 5, 4]} intensity={2} />
                        <Suspense fallback={null}>
                            <Spin>
                                <ShowcaseModel url={url} />
                            </Spin>
                        </Suspense>
                    </RenderTexture>
                </meshBasicMaterial>
            </mesh>

            {active && (
                <Html position={[0, -SCREEN.size / 2 - 0.2, 0]} center className="gameboy-hint">
                    click for next · {label}
                </Html>
            )}
        </group>
    )
}

function Spin({ children }: { children: ReactNode }) {
    const ref = useRef<Group>(null)
    useFrame((_, delta) => {
        if (ref.current) ref.current.rotation.y += delta * 0.8
    })
    return <group ref={ref}>{children}</group>
}

function ShowcaseModel({ url }: { url: string }) {
    const { scene } = useGLTF(url)
    return (
        <Center key={url}>
            <Resize scale={1.6}>
                <primitive object={scene} />
            </Resize>
        </Center>
    )
}