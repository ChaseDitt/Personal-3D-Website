// Holds the text of the hover label. It lives outside of React so the 3D objects and the HTML computer screen can both set it
let current: string | null = null
const listeners = new Set<() => void>()

function set(text: string | null) {
    if (text === current) return
    current = text
    listeners.forEach((listener) => listener())
}

export const showLabel = (text: string) => set(text)

// Only hides the label if its still the one showing, so leaving one object can't hide the label of the next
export function hideLabel(text: string) {
    if (current === text) set(null)
}

// Used by HoverLabel.tsx to re-render when the text changes
export const getLabel = () => current
export function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}
