const ceiling = {
    position: [11, 50, 32] as const,
    color: '#f5c988',
    intensity: 2000,
}

const ambient = { color: '#ffffff', intensity: 0.5 }

export function WorldLighting() {
    return (
        <>
            <ambientLight color={ambient.color} intensity={ambient.intensity} />

            <pointLight position={ceiling.position} color={ceiling.color} intensity={ceiling.intensity} />

            <mesh position={ceiling.position}>
                <sphereGeometry args={[1]} />
                <meshBasicMaterial color={ceiling.color} />
            </mesh>
        </>
    )
}
