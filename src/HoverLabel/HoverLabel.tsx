// Basic imports
import { useEffect, useRef, useSyncExternalStore } from 'react'

// File imports
import { getLabel, subscribe } from './labelStore'
import './HoverLabel.css'

// The text that follows the cursor when hovering an interactive object, used in App.tsx
export function HoverLabel() {
    const label = useSyncExternalStore(subscribe, getLabel)
    const box = useRef<HTMLDivElement>(null)

    // Move the box directly instead of using state, so nothing re-renders on every mouse movement
    useEffect(() => {
        function onMove(e: PointerEvent) {
            if (box.current) box.current.style.translate = `${e.clientX}px ${e.clientY}px`
        }
        window.addEventListener('pointermove', onMove, true) // true = capture, so it still runs when something stops the event
        return () => window.removeEventListener('pointermove', onMove, true)
    }, [])

    return (
        <div ref={box} className="hover-label" hidden={!label}>
            {label}
        </div>
    )
}
