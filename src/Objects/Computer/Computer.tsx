// Basic imports
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Matrix4, Vector3, type Group } from 'three'

// File imports
import { WorldItem } from '../World/WorldItem'
import { showLabel, hideLabel } from '../../HoverLabel/labelStore'
import GitHubPanel from './GithubPanel'

// Variables for when we use the ComputerScreen function, props if you will
type ComputerProps = {
    active: boolean
    label?: string // Hover text
    onInteract: () => void
}

// Variables that are constants but the stuff inside said constants can change
export const computerScreen = new Vector3()

// Variables that are true constants
export const COMPUTER_POSITION = new Vector3()
export const SCREEN_SIZE = { width: 900, height: 720}
const DISTANCE_FACTOR = 0.87 // How big the panel is on the screen
const PIXEL = DISTANCE_FACTOR / 400 // The size of one panel pixel in the 3D world, 400 is the number drei uses

// Turns a pixel on the panel into a point on the screen in the 3D world. Html measures y downwards from the corner, 3D measures it upwards from the middle
const panelToWorld = new Matrix4()
    .makeRotationY(Math.PI / 2)
    .scale(new Vector3(PIXEL, -PIXEL, PIXEL))
    .multiply(new Matrix4().makeTranslation(-SCREEN_SIZE.width / 2, -SCREEN_SIZE.height / 2, 0))
const toPixels = new Matrix4()
const matrix = new Matrix4()

// Export function that is called in World.tsx to render the computer object
export function Computer({ active, label, onInteract }: ComputerProps) {
    return (
        <WorldItem name="computer" label={label} onClick={onInteract}>
            <ComputerScreen active={active} label={label} onInteract={onInteract} />
        </WorldItem>
    )
}

// Render the computer screen, including the GitHub panel inside it, call this in the Computer function
function ComputerScreen({ active, label, onInteract }: ComputerProps) {

    // Get the location of the computer model in the 3D world
    const anchor = useRef<Group>(null)
    useEffect(() => {
        anchor.current?.getWorldPosition(computerScreen)
    }, [])

    // Drei places the panel with nested 3D CSS, and Firefox drops pieces of that while the camera moves (white triangles).
    // This replaces it each frame with one flat transform that lands in the same place
    const panel = useRef<HTMLDivElement>(null)
    useFrame(({ camera, size }) => {
        const inner = panel.current?.parentElement?.parentElement // The two divs drei wraps around the panel
        const outer = inner?.parentElement
        if (!anchor.current || !inner || !outer) return

        toPixels.makeScale(size.width / 2, -size.height / 2, 1).setPosition(size.width / 2, size.height / 2, 0)
        const m = matrix.copy(toPixels)
            .multiply(camera.projectionMatrix)
            .multiply(camera.matrixWorldInverse)
            .multiply(anchor.current.matrixWorld)
            .multiply(panelToWorld).elements
        const w = m[15]
        const flat = [m[0], m[1], 0, m[3], m[4], m[5], 0, m[7], 0, 0, w, 0, m[12], m[13], 0, w].map((n) => n / w)

        outer.style.transform = 'none'
        outer.style.transformStyle = 'flat'
        if (outer.parentElement) outer.parentElement.style.perspective = 'none'
        inner.style.transformOrigin = '0 0'
        inner.style.transform = `matrix3d(${flat.map((n) => n.toFixed(10)).join()})`
    })

    return (
        <group ref={anchor} position={[1, 2.1, 0]}>
            <Html rotation={[0, Math.PI / 2, 0]} transform occlude="blending" distanceFactor={DISTANCE_FACTOR}>
                {/* The panel is HTML sitting over the canvas, so the 3D hover in WorldItem can't see the cursor here and it needs its own */}
                <div
                    ref={panel}
                    onPointerMove={(e) => {
                        e.stopPropagation()
                        if (label) showLabel(label)
                    }}
                    onPointerLeave={() => label && hideLabel(label)}
                    onClickCapture={(e) => {
                        if (active) return // Zoomed in already, so let the links work
                        e.preventDefault() // Zoom in instead of opening a link
                        onInteract()
                    }}
                    onClick={(e) => e.stopPropagation()} // The 3D scene would think the click was somewhere else
                >
                    <GitHubPanel />
                </div>
            </Html>
        </group>
    )
}
