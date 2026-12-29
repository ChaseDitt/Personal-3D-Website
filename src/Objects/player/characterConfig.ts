// Configuration for the player character, including model file, scale, capsule dimensions, and animations.
export const character = {
    file: 'momomagnent.glb',
    scale: .2,
    yaw: -Math.PI / 2,
    originHeight: .25,
    capsuleHalfHeight: 0.5,
    capsuleRadius: 0.5,

    animations: {idle: 'idle', walk: 'walk',jump: 'jump'},
    walkClipSpeed: 2.0,
}

// The height of the character's feet from the ground, used for raycasting and collision detection.
export const FEET = character.capsuleHalfHeight + character.capsuleRadius