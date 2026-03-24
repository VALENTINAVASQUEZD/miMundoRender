import { usePlane } from "@react-three/cannon"

type GroundPlaneProps = {
  /**
   * Altura Y del plano infinito. El mínimo del bbox del GLB suele ser demasiado bajo
   * (bases de muros, decoración) y hunde al jugador bajo el nivel jugable.
   * Ajusta si tu suelo visible no está en y=0.
   */
  y?: number
}

/** Plano infinito estático como red de seguridad bajo el trimesh del Environment. */
export default function GroundPlane({ y = 0 }: GroundPlaneProps) {
  const [ref] = usePlane(() => ({
    type: "Static",
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, y, 0],
  }))

  return <mesh ref={ref} visible={false} />
}
