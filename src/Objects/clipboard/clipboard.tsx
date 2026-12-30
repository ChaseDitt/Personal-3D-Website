// Basic Imports
import { useEffect, useMemo, useRef } from 'react'
import { Html, useGLTF, useTexture } from '@react-three/drei'
import { SRGBColorSpace, Vector3, type Group, type Mesh } from 'three'

// File imports
import { WORLD_URL, WorldItem } from '../World/WorldItem'

// Style import
import './clipboard.css'

// References to the resume files path
const RESUME_IMAGE = `${import.meta.env.BASE_URL}documents/resume.png`
const RESUME_PDF = `${import.meta.env.BASE_URL}documents/resume.pdf`

// Variables that are true constants
const PAPER_WIDTH = 1.635
const PAPER_HEIGHT = 2.31
const PAPER_TURN = 1.4665
const PAPER_LIFT = 0.017

// Variables that are constants but the stuff inside said constants can change
export const clipboardCenter = new Vector3()

// Variables for when we use the Clipboard function, props if you will
type ClipboardProps = {
    label?: string // Hover text
    active: boolean
    onInteract: () => void
}

// Export function that is called in World.tsx to render the clipboard object
export function Clipboard({ label, active, onInteract }: ClipboardProps) {
    return (
        <WorldItem name="clipboard" label={label} onClick={onInteract}>
            <Paper active={active} />
        </WorldItem>
    )
}

// Helper function to calculate the middle point of a mesh's geometry. Take all corner points and average them to get the center
function middleOf(mesh: Mesh) {
    const corners = mesh.geometry.attributes.position
    const sum = new Vector3()
    const p = new Vector3()
    for (let i = 0; i < corners.count; i++) sum.add(p.fromBufferAttribute(corners, i))
    return sum.divideScalar(corners.count)
}

// Render the paper on the clipboard, including the download link if active
function Paper({ active }: { active: boolean }) {
    // Reference to the anchor group for the paper, used to get its world position
    const anchor = useRef<Group>(null)

    // Load the resume image as a texture for the paper.
    const texture = useTexture(RESUME_IMAGE, (t) => {
        t.colorSpace = SRGBColorSpace
        t.anisotropy = 8
    })

    // Load the world GLTF scene to get the clipboard mesh for positioning the paper. This is fine since it just gets it from memory and isnt duplicated work from World.tsx
    const { scene } = useGLTF(WORLD_URL)
    const position = useMemo(() => {
        const board = scene.getObjectByName('clipboard') as Mesh
        const centre = middleOf(board)
        centre.y += PAPER_LIFT
        return centre
    }, [scene])

    // Update the clipboard center whenever the paper position changes. This ensures the global clipboardCenter variable is always accurate
    useEffect(() => {
        anchor.current?.getWorldPosition(clipboardCenter)
    }, [position])

    return (
        <group ref={anchor} position={position} rotation={[0, PAPER_TURN, 0]}>
            <mesh position={[0, 0, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[PAPER_WIDTH, PAPER_HEIGHT]} /> // The geometry of the paper plane
                <meshStandardMaterial map={texture} roughness={0.9} /> // The resume texture applied to the paper

                {active && (
                    <Html position={[0, -PAPER_HEIGHT / 2 + 0.25, 0]} center>
                        <a className="paper-download" href={RESUME_PDF} download="resume.pdf">
                            Download PDF
                        </a>
                    </Html>
                )}
            </mesh>
        </group>
    )
}
