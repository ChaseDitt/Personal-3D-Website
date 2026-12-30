// File imports
import { WorldItem } from './WorldItem'
import { Robot } from '../Robot/Robot'
import type { View } from '../../Cameras/CameraRig'
import { Computer } from '../Computer/Computer'
import { Clipboard } from '../clipboard/clipboard'
import { Gameboy } from '../gameboy/gameboy'

// Variables for when we use the World function, props if you will
type WorldProps = {
    view: View
    onFocus: (view: Exclude<View, 'desk'>) => void
}

export function World({ view, onFocus }: WorldProps) {
    const labels = view === 'desk' // Only show the hover labels while walking around, not when zoomed in on something

    return (
        <>
            // Dedicated file imports
            <Robot />
            <Computer active={view === 'computer'} label={labels ? 'About Me' : undefined} onInteract={() => onFocus('computer')} />
            <Clipboard label={labels ? 'Resume' : undefined} active={view === 'clipboard'} onInteract={() => onFocus('clipboard')} />
            <Gameboy label={labels ? 'Model Showcase' : undefined} active={view === 'gameboy'} onInteract={() => onFocus('gameboy')} />

            // Gameboy components
            <WorldItem name="gameboy_base" collider="hull" />
            <WorldItem name="gameboy_hinge" />

            // Desk components
            <WorldItem name="desk" collider="hull" />
            <WorldItem name="desk_legs" collider={false} />

            // Desk items
            <WorldItem name="book_1" />
            <WorldItem name="book_1001" />
            <WorldItem name="book_1002" />
            <WorldItem name="coaster" />
            <WorldItem name="coffee" />
            <WorldItem name="coffee_mug" />
            <WorldItem name="lamp" collider="trimesh" />
            <WorldItem name="speaker_1" />
            <WorldItem name="speaker_2" />
            <WorldItem name="keyboard" />
            <WorldItem name="mousepad" />
            <WorldItem name="mouse" />
            <WorldItem name="mouse_cable" collider={false} />
            <WorldItem name="keyboard_cable" collider={false} />

            // Lights
            <WorldItem name="computer_light" collider={false} />
            <WorldItem name="lamp_light" collider={false} />
            <WorldItem name="gameboy_light" collider={false} />

            // Structures
            <WorldItem name="room" collider="trimesh" />
            <WorldItem name="window" />
        </>
    )
}
