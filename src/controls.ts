import type { KeyboardControlsEntry } from '@react-three/drei'

export type Control = 'forward' | 'back' | 'left' | 'right' | 'jump'

export const keyMap: KeyboardControlsEntry<Control>[] = [
    { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
    { name: 'back', keys: ['ArrowDown', 'KeyS'] },
    { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
    { name: 'right', keys: ['ArrowRight', 'KeyD'] },
    { name: 'jump', keys: ['Space'] },
]