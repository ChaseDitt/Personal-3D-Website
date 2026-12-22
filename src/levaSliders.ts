import { folder } from 'leva'

type Vec3 = [number, number, number]
type Slider = { value: number; min: number; max: number; step: number; label: string }

// Leva shows a 3-number array as typed inputs; this makes x, y and z separate sliders instead.
// Each slider runs `range` either side of its default. `name` keeps the keys unique when one
// panel folder has more than one position (e.g. a light's position next to another light's).
export function xyzSliders<N extends string>(name: N, [x, y, z]: Vec3, range = 10, step = 0.05) {
    const slider = (value: number, label: string): Slider => ({ value, min: value - range, max: value + range, step, label })
    const sliders = {
        [`${name}X`]: slider(x, 'x'),
        [`${name}Y`]: slider(y, 'y'),
        [`${name}Z`]: slider(z, 'z'),
    } as Record<`${N}${'X' | 'Y' | 'Z'}`, Slider>
    return folder(sliders)
}

// Reads the three slider values back out as a position array
export function readXyz<N extends string>(values: Record<`${N}${'X' | 'Y' | 'Z'}`, number>, name: N): Vec3 {
    return [values[`${name}X`], values[`${name}Y`], values[`${name}Z`]]
}
