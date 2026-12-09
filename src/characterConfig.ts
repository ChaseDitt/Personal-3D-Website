export const character = {
    file: 'momomagnent.glb',
    scale: .2,
    yaw: -Math.PI / 2, // Fixed rotation around Y in radians
    originHeight: .25, // How far the models origin is above its feet AFTER scaling
    capsuleHalfHeight: 0.5, // Is half the straight middle wahtever that means
    capsuleRadius: 0.5, // The radius of that middle each rounded cap ^

    // The models animations
    animations: {idle: 'idle', walk: 'walk',jump: 'jump'},
    // walk animation feet speed
    walkClipSpeed: 2.0,
}

export const FEET = character.capsuleHalfHeight + character.capsuleRadius