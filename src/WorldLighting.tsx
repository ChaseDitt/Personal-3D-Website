import { folder, useControls } from 'leva'
import { readXyz, xyzSliders } from './levaSliders'

export function WorldLighting() {
    // Live sliders (Leva panel, dev only). The values here are the defaults.
    const controls = useControls('Lighting', {
        Ambient: folder({
            sky: '#c6ddff',
            ground: '#665544',
            ambient: { value: 1.1, min: 0, max: 5, step: 0.05, label: 'intensity' },
        }),
        Sun: folder({
            'sun position': xyzSliders('sun', [8, 14, 6], 20, 0.1),
            sunColor: { value: '#ffe1b5', label: 'color' },
            sunIntensity: { value: 2.2, min: 0, max: 10, step: 0.05, label: 'intensity' },
        }),
        Fill: folder({
            'fill position': xyzSliders('fill', [-6, 5, -8], 20, 0.1),
            fillColor: { value: '#91b8ff', label: 'color' },
            fillIntensity: { value: 0.7, min: 0, max: 5, step: 0.05, label: 'intensity' },
        }),
    })
    const { sky, ground, ambient, sunColor, sunIntensity, fillColor, fillIntensity } = controls
    const sunPosition = readXyz(controls, 'sun')
    const fillPosition = readXyz(controls, 'fill')

    return (
        <>
            <hemisphereLight color={sky} groundColor={ground} intensity={ambient} />
            <directionalLight
                position={sunPosition}
                color={sunColor}
                intensity={sunIntensity}
                castShadow={true}
                shadow-mapSize={[2048, 2048]}
                shadow-normalBias={0.02}
            >
                {/* The view the light sees, used to render shadows and other thangs etc
                    First 4 values of args are its left, right, top, and bottom limits in meters
                    The last two values are the near and far planes of the camera */}
                <orthographicCamera attach="shadow-camera" args={[-16, 16, -16, 0.5, 45]} />
            </directionalLight>
            <directionalLight position={fillPosition} color={fillColor} intensity={fillIntensity} />
        </>
    )
}
