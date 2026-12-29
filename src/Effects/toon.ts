// Basic imports
import { DataTexture, Material, Mesh, MeshStandardMaterial, MeshToonMaterial, NearestFilter, RedFormat, type Object3D } from 'three'

// Variables that are true constants
const STEPS = new Uint8Array([0, 140, 255]) // Brightness of the three bands, from 0 to 255: facing away from the light, side-on, facing it

const ramp = new DataTexture(STEPS, STEPS.length, 1, RedFormat)
ramp.minFilter = NearestFilter
ramp.magFilter = NearestFilter
ramp.generateMipmaps = false
ramp.needsUpdate = true

// Remembers the toon version of each material, so objects that share one keep sharing it
const converted = new WeakMap<Material, MeshToonMaterial>()

export function toToon(source: Material): Material {
    // MeshPhysicalMaterial counts as a MeshStandardMaterial too. Anything else is left alone
    if (!(source instanceof MeshStandardMaterial)) return source

    const existing = converted.get(source)
    if (existing) return existing

    const toon = new MeshToonMaterial({
        name: source.name,
        gradientMap: ramp,
        color: source.color,
        map: source.map,
        normalMap: source.normalMap,
        normalScale: source.normalScale,
        alphaMap: source.alphaMap,
        emissive: source.emissive,
        emissiveMap: source.emissiveMap,
        emissiveIntensity: source.toneMapped ? Math.min(source.emissiveIntensity, 1) : source.emissiveIntensity,
        transparent: source.transparent,
        opacity: source.opacity,
        alphaTest: source.alphaTest,
        side: source.side,
        vertexColors: source.vertexColors,
        depthWrite: source.depthWrite,
        toneMapped: source.toneMapped,
    })
    converted.set(source, toon)
    return toon
}

// Swaps the materials on every mesh inside a cloned object. Never pass the original useGLTF scene
export function applyToon(clone: Object3D) {
    clone.traverse((child) => {
        if (!(child instanceof Mesh)) return
        child.material = Array.isArray(child.material) ? child.material.map(toToon) : toToon(child.material)
    })
}