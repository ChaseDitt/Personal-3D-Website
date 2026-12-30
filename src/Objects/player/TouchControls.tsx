// Basic imports
import { useEffect, useRef, type PointerEvent } from 'react'

// File imports
import { resetTouch, touch } from './touchInput'
import './TouchControls.css'

// Variables that are true constants
const RADIUS = 50 // How far the stick can move from the middle, in pixels

// Variables for when we use the TouchControls function, props if you will
type TouchControlsProps = {
    zoomed: boolean // True when looking at the computer, clipboard or gameboy
    onBack: () => void
}

// The joystick, jump and back buttons for phones, used in App.tsx. The CSS hides them on devices with a mouse
export function TouchControls({ zoomed, onBack }: TouchControlsProps) {
    const knob = useRef<HTMLDivElement>(null)

    // The stick goes away when you zoom in, so make sure the player doesn't keep walking
    useEffect(() => resetTouch, [zoomed])

    function move(e: PointerEvent<HTMLDivElement>) {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return // Only follow the finger that is holding the stick

        // Distance from the middle of the stick, kept inside of the circle
        const box = e.currentTarget.getBoundingClientRect()
        let x = e.clientX - (box.left + box.width / 2)
        let y = e.clientY - (box.top + box.height / 2)
        const pull = Math.max(1, Math.hypot(x, y) / RADIUS)
        x /= pull
        y /= pull

        touch.x = x / RADIUS
        touch.y = -y / RADIUS // Up on the screen is forward
        if (knob.current) knob.current.style.translate = `${x}px ${y}px`
    }

    function release() {
        touch.x = 0
        touch.y = 0
        if (knob.current) knob.current.style.translate = '0px 0px'
    }

    if (zoomed) return <button className="touch touch-back" onClick={onBack}>Back</button>

    return (
        <>
            <div
                className="touch touch-stick"
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId) // Keep following the finger even if it slides off the stick
                    move(e)
                }}
                onPointerMove={move}
                onLostPointerCapture={release}
            >
                <div ref={knob} className="touch-knob" />
            </div>
            <button
                className="touch touch-jump"
                onPointerDown={() => { touch.jump = true }}
                onPointerUp={() => { touch.jump = false }}
                onPointerCancel={() => { touch.jump = false }}
            >
                Jump
            </button>
        </>
    )
}
