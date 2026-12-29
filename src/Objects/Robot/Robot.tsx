// Basic imports
import { useState } from 'react'

// File imports
import { Html } from '@react-three/drei'
import { WorldItem } from '../World/WorldItem'
import { RobotDialogue } from './DialogueBox'

// Export function called in World.tsx
export function Robot() {
    const [showDialogue, setShowDialogue] = useState(false)

    const bubbleHeight = 6 // Height of the text bubble above the robot model

    // Once the robot is interacted with, show the dialogue box
    function interact() {
        setShowDialogue(true)
    }

    return (
        <WorldItem name="robot" onClick={interact}>
            {showDialogue && (
                <Html position={[0, bubbleHeight, 0]} center>
                    <RobotDialogue onComplete={() => setShowDialogue(false)} />
                </Html>
            )}
        </WorldItem>
    )
}
