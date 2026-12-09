export const character = {
    file: 'momomagnent.glb',
    scale: .2,
    yaw: 0, // Fixed rotation around Y in radians
    originHeight: .25, // How far the models origin is above its feet AFTER scaling
    capsuleHalfHeight: 0.5, // Is half the straight middle wahtever that means
    capsuleRadius: 0.5 // The radius of that middle each rounded cap ^
}

export const FEET = character.capsuleHalfHeight + character.capsuleRadius