export function WorldLighting() {
    return (
        <>
            <hemisphereLight color="c6ddff" groundColor="665544" intensity={1.1} />
            <directionalLight
                position={[8, 14, 6]}
                color="ffe1b5"
                intensity={2.2}
                castShadow={true}
                shadow-mapSize={[2048, 2048]}
                shadow-normalBias={0.02}
            > 
                // The view the light sees, used to render shadows and other thangs etc
                // First 4 values of args are its left, right, top, and bottom limits in meters
                // The last two values are the near and far planes of the camera
                <orthographicCamera attach="shadow-camera" args={[-16, 16, -16, 0.5, 45]} />
            </directionalLight>
            <directionalLight position={[-6, 5, -8]} color="#91b8ff" intensity={0.7} />
        </>
    )
}