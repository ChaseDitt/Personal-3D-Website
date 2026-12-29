const ceiling = {
    position: [11, 50, 32] as const,
    color: '#f5c988',
    intensity: 2000,
}

const ambient = { color: '#ffffff', intensity: 0.5 }

const ACTIVE_EFFECTS = { TOON: true }

// TOON Effects
const toonKey = { position: [-12, 30, 8] as const, color: '#fff1d6', intensity: 2.2 }  // main light
const toonFill = { position: [20, 12, 10] as const, color: '#b9cdf5', intensity: 0.3 } // softens the dark side
const toonAmbient = { color: '#dfe6ff', intensity: 1 }

export function WorldLighting() {
    return (
        <>

            {ACTIVE_EFFECTS.TOON ? (
                 <>
                    <ambientLight color={toonAmbient.color} intensity={toonAmbient.intensity} />
                    <directionalLight position={toonKey.position} color={toonKey.color} intensity={toonKey.intensity} castShadow shadow-mapSize={[4096, 4096]} shadow-normalBias={0.05}>
                        <orthographicCamera attach="shadow-camera" args={[-40, 40, 40, -40, 1, 90]} />
                    </directionalLight>
                    <directionalLight position={toonFill.position} color={toonFill.color} intensity={toonFill.intensity} />
                </>
            ) : (
                <>
                    {/* Basic Lighting */}
                    <ambientLight color={ambient.color} intensity={ambient.intensity} />
                    <pointLight position={ceiling.position} color={ceiling.color} intensity={ceiling.intensity} />
                </>
            )}
            <mesh position={ceiling.position}>
                <sphereGeometry args={[1]} />
                <meshBasicMaterial color={ceiling.color} />
            </mesh>
        </>
    )
}
