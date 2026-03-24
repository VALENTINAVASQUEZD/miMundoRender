import * as THREE from "three"
import { useMemo } from "react"
import { useTrimesh } from "@react-three/cannon"

type Props = {
  geometry: THREE.BufferGeometry
}

export default function Collider({ geometry }: Props) {
  const { vertices, indices } = useMemo(() => {
    if (!geometry.attributes?.position || !geometry.index) {
      return { vertices: [], indices: [] }
    }

    return {
      vertices: Array.from(
        geometry.attributes.position.array as Float32Array
      ),
      indices: Array.from(
        geometry.index.array as Uint16Array | Uint32Array
      ),
    }
  }, [geometry])

  useTrimesh(() => ({
    args: [vertices, indices],
    type: "Static",
  }))

  return null
}