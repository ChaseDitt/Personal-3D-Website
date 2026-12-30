// What the on-screen phone controls are doing right now, set in TouchControls.tsx and read every frame in Player.tsx
// x is right and y is forward, both go from -1 to 1
export const touch = { x: 0, y: 0, jump: false }

export function resetTouch() {
    touch.x = 0
    touch.y = 0
    touch.jump = false
}
