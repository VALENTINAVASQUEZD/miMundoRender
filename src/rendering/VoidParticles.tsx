import { useFrame } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import * as THREE from "three"

const COUNT = 300

export default function VoidParticles() {
    const pointsRef = useRef<THREE.Points>(null!)

    const { positions, velocities } = useMemo(() => {
        const positions = new Float32Array(COUNT * 3)
        const velocities = new Float32Array(COUNT * 3)

        for (let i = 0; i < COUNT; i++) {
            const i3 = i * 3

            // 🔥 distribución alrededor del escenario
            positions[i3 + 0] = (Math.random() - 0.5) * 40
            positions[i3 + 1] = Math.random() * 20 + 2
            positions[i3 + 2] = (Math.random() - 0.5) * 40

            velocities[i3 + 0] = (Math.random() - 0.5) * 0.02
            velocities[i3 + 1] = -Math.random() * 0.02
            velocities[i3 + 2] = (Math.random() - 0.5) * 0.02
        }

        return { positions, velocities }
    }, [])

    useFrame(() => {
        const positionsArray = pointsRef.current.geometry.attributes.position
            .array as Float32Array

        for (let i = 0; i < COUNT; i++) {
            const i3 = i * 3

            positionsArray[i3 + 0] += velocities[i3 + 0]
            positionsArray[i3 + 1] += velocities[i3 + 1]
            positionsArray[i3 + 2] += velocities[i3 + 2]

            // 🔁 reciclar partículas (loop infinito)
            if (positionsArray[i3 + 1] < 0) {
                positionsArray[i3 + 1] = Math.random() * 20 + 10
            }
        }

        pointsRef.current.geometry.attributes.position.needsUpdate = true
    })

    return (
        <points ref={pointsRef}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />
            </bufferGeometry>

            <pointsMaterial
                size={0.15}
                color="#88ccff"
                transparent
                opacity={0.7}
                depthWrite={false}
            />
        </points>
    )
}