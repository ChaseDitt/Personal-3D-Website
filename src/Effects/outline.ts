import { BackSide, BufferAttribute, BufferGeometry, Color, EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, SkinnedMesh, Vector3, type Object3D } from 'three'

const THICKNESS = 0.005 // Line width, as a fraction of half the screen height
const COLOR = new Color('#14100f')
const CREASE_ANGLE = 35 // Draw a line inside the object where two faces meet at more than this many degrees

// A black copy of the mesh, seen from the inside, with its edges pushed outward on screen
const shell = new MeshBasicMaterial({ color: COLOR, side: BackSide, toneMapped: false })
shell.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        #ifdef USE_SKINNING
            vec3 outward = objectNormal;
        #else
            vec3 outward = normal;
        #endif
        vec2 push = (projectionMatrix * vec4(normalMatrix * outward, 0.0)).xy;
        float aspect = projectionMatrix[1][1] / projectionMatrix[0][0];
        push.x *= aspect;
        push = push / max(length(push), 0.0001) * ${THICKNESS.toFixed(4)};
        push.x /= aspect;
        gl_Position.xy += push * gl_Position.w;`,
    )
}

// The thin lines along sharp edges
const creases = new LineBasicMaterial({ color: COLOR, toneMapped: false })
creases.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        gl_Position.z -= 0.00004 * gl_Position.w;`, // Nudged toward the camera so the surface doesn't cover it
    )
}

// Corners need one shared direction to be pushed in, or the outline splits open there
const smoothed = new WeakMap<BufferGeometry, BufferGeometry>()
function smooth(source: BufferGeometry) {
    const existing = smoothed.get(source)
    if (existing) return existing

    const { position, normal } = source.attributes
    const sums = new Map<string, Vector3>()
    const p = new Vector3()
    const key = (i: number) => p.fromBufferAttribute(position, i).toArray().map((n) => n.toFixed(4)).join()
    for (let i = 0; i < position.count; i++) {
        const k = key(i)
        const sum = sums.get(k) ?? new Vector3()
        sums.set(k, sum.add(p.fromBufferAttribute(normal, i)))
    }
    const normals = new BufferAttribute(new Float32Array(position.count * 3), 3)
    for (let i = 0; i < position.count; i++) {
        const n = sums.get(key(i))!
        p.copy(n).normalize()
        normals.setXYZ(i, p.x, p.y, p.z)
    }
    const result = new BufferGeometry()
    for (const name in source.attributes) result.setAttribute(name, source.attributes[name])
    result.setAttribute('normal', normals)
    result.setIndex(source.index)
    smoothed.set(source, result)
    return result
}

// The sharp edges of a shape, worked out once and reused
const edges = new WeakMap<BufferGeometry, EdgesGeometry>()
function edgesOf(source: BufferGeometry) {
    const result = edges.get(source) ?? new EdgesGeometry(source, CREASE_ANGLE)
    edges.set(source, result)
    return result
}

// Adds black lines to every solid mesh inside a cloned object
export function applyOutline(clone: Object3D) {
    const meshes: Mesh[] = []
    clone.traverse((child) => {
        if (child instanceof Mesh && !child.material.transparent) meshes.push(child)
    })
    for (const mesh of meshes) {
        const shape = smooth(mesh.geometry)
        let outline: Mesh
        if (mesh instanceof SkinnedMesh) {
            const skinned = new SkinnedMesh(shape, shell)
            skinned.bind(mesh.skeleton, mesh.bindMatrix) // Follow the same bones, so it animates with the character
            outline = skinned
        } else {
            outline = new Mesh(shape, shell)
        }
        outline.raycast = () => {} // Clicks go through to the real object
        outline.userData.r3RapierType = 'MeshCollider' // Stops rapier from building a second collider from it
        mesh.add(outline)

        // Inner lines don't bend with bones, so the character only gets the outer line
        if (!(mesh instanceof SkinnedMesh)) {
            const lines = new LineSegments(edgesOf(mesh.geometry), creases)
            lines.raycast = () => {}
            mesh.add(lines)
        }
    }
}
