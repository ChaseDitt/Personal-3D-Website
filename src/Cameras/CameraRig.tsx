// Basic imports
import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { MathUtils, Vector3, type Object3D, type PerspectiveCamera as Camera } from 'three'

// Import the view points for the interactive objects
import { computerScreen } from '../Objects/Computer/Computer'
import { clipboardCenter } from '../Objects/clipboard/clipboard'
import { gameboyScreen } from '../Objects/gameboy/gameboy'

// List of all the possible views currently supported
export type View = 'desk' | 'computer' | 'clipboard' | 'gameboy'

// Where the camera goes for each object you can zoom in on.
//   look   = the point to aim at, get this from the object itself so if it moves I dont have to come in and manually update it
//   offset = where the camera sits relative to that point, in world units. This Ill change here cause it makes sense to me.
const FOCUS: Record<Exclude<View, 'desk'>, { look: Vector3; offset: Vector3; fov: number }> = {
    computer:  { look: computerScreen,  offset: new Vector3(0, 0, 8),  fov: 50 }, // straight in front of the screen
    clipboard: { look: clipboardCenter, offset: new Vector3(0, 11, 2), fov: 40 }, // above it, tilted slightly toward you
    gameboy:   { look: gameboyScreen, offset: new Vector3(-2, 1.72, 4.24), fov: 50 }, // in front of the Game Boy screen
}

// Variables that are true constants
const DESK_OFFSET = new Vector3(0, 10, 20)
const DESK_FOV = 35          // Default fov
const MIN_FOV = 15           // Most zoomed in
const MAX_FOV = 60           // Most zoomed out
const ZOOM_SPEED = 0.02      // degrees of FOV per unit of wheel movement (one mouse notch ≈ 100 units, so ≈ 2°)
const SPEED = 3 // Speed of the transition between cameras
const MIN_ASPECT = 0.9 // Screens narrower than this (width / height), like phones, get a wider fov so the sides aren't cut off

// Widen the fov on narrow screens so you see as much from side to side as you would at MIN_ASPECT
function fitFov(fov: number, aspect: number) {
    if (aspect >= MIN_ASPECT) return fov
    return MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov) / 2) * MIN_ASPECT / aspect))
}

// Variables that are constants but the stuff inside said constants can change
const player = new Vector3()
const wantedPos = new Vector3()
const wantedLook = new Vector3()

// Variables for when we use the CameraRig function, props if you will
type CameraRigProps = {
    view: View
    target: RefObject<Object3D | null> // the character, followed in the desk view
}

// The component itself that is used in Experiance.tsx
export function CameraRig({ view, target }: CameraRigProps) {

    // Variables for this component instance
    const camera = useRef<Camera>(null) // Camera reference
    const look = useRef(new Vector3()) // The point the camera is looking at
    const deskFov = useRef(DESK_FOV) // The zoom you've scrolled to, kept while you visit the computer. It starts with the DESK_FOV constant cause thats the default but this one changes.

     // Listen on the element around the canvas, because the canvas itself lets the mouse through to the computer screen behind it (see index.css)
     // useThree gives access to everything in the scenes state. .gl gets the three.js renderer, and the .domElement is the canvas element itself
    const container = useThree((state) => state.gl.domElement.parentElement)

    // The useEffect that listens for the mouse wheel and changes the fov accordingly
    useEffect(() => {
        function onWheel(e: WheelEvent) {

            // If we are on anything but the walk around mode dont listen to the scroll cause I set those fovs manually and dont want them to change, atleast for now
            if (view !== 'desk') return

            // Default is the page actually scrolling so turn that off because there isnt a need for it
            e.preventDefault() 

            // Scrolling down (positive deltaY) zooms out: wider FOV. Clamp keeps it between the limits.
            deskFov.current = Math.min(MAX_FOV, Math.max(MIN_FOV, deskFov.current + e.deltaY * ZOOM_SPEED))
        }

        if (!container) return
        container.addEventListener('wheel', onWheel, { passive: false }) // passive: false is what allows preventDefault() inside a wheel listener
        return () => container.removeEventListener('wheel', onWheel)
    }, [container, view])

    // Updates that are done each frame, like moving the camera smoothly and adjusting the FOV which is what is done here
    useFrame(({ size }, delta) => {
        const cam = camera.current // Three.js camera which is automatically created by React3Fiber in the return ref
        if (!cam) return

        // If the view is not the walk around mode then set the camera to the predefined focus spot for that view
        if (view !== 'desk') {

                // Get the postion of the camera based on the preset location and offset that its going to start moving toward
                const spot = FOCUS[view]
                wantedPos.copy(spot.look).add(spot.offset)
                wantedLook.copy(spot.look)
        
        } else {
            // Nothing to follow until the physics are set up
            if (!target.current) return
            
            // If focus is on the character, get its world position and set the wanted camera position relative to it
            target.current.getWorldPosition(player)
            wantedPos.copy(player).add(DESK_OFFSET)
            
            // Look along the offset from where the camera is now, so the view never turns while following
            wantedLook.copy(cam.position).sub(DESK_OFFSET)
        }

        // Move the camera towards the wanteded position until they are the same. If wantedPos and wantedLook change then it will start moving again.
        const t = 1 - Math.exp(-SPEED * delta) // The smoothness of the transition depending on the speed and the frame delta time
        cam.position.lerp(wantedPos, t) // lerp is interpolation between current and target position
        look.current.lerp(wantedLook, t)
        cam.lookAt(look.current) // Update where the camera is moving so its always focused on the target point

        // Ease the zoom
        const fov = fitFov(view === 'desk' ? deskFov.current : FOCUS[view].fov, size.width / size.height)
         if (Math.abs(cam.fov - fov) > 0.01) {
            cam.fov += (fov - cam.fov) * t
            cam.updateProjectionMatrix()
        }
    })
    
    return <PerspectiveCamera ref={camera} makeDefault fov={DESK_FOV} position={[-2, 8, 12]} />
}