import { useMemo } from "react"
import { useTrimesh } from "@react-three/cannon"
import * as THREE from "three"

type Props = {
  mesh: THREE.Mesh
}

const tmp = new THREE.Vector3()

/** Vértices en mundo (incluye padres del GLB) e índices válidos para cannon-es. */
function getTrimeshArgs(mesh: THREE.Mesh): [Float32Array, Uint32Array] {
  mesh.updateMatrixWorld(true)

  const geometry = mesh.geometry
  const position = geometry.attributes.position.array as Float32Array
  const worldVerts = new Float32Array(position.length)
  const mw = mesh.matrixWorld

  for (let i = 0; i < position.length; i += 3) {
    tmp.set(position[i], position[i + 1], position[i + 2]).applyMatrix4(mw)
    worldVerts[i] = tmp.x
    worldVerts[i + 1] = tmp.y
    worldVerts[i + 2] = tmp.z
  }

  let indices: Uint32Array
  if (geometry.index) {
    const arr = geometry.index.array
    indices = new Uint32Array(arr)
  } else {
    const count = geometry.attributes.position.count
    indices = new Uint32Array(count)
    for (let i = 0; i < count; i++) indices[i] = i
  }

  return [worldVerts, indices]
}

export default function Collider({ mesh }: Props) {
  const [vertices, indices] = useMemo(() => getTrimeshArgs(mesh), [mesh])

  const [ref] = useTrimesh(
    () => ({
      type: "Static" as const,
      args: [vertices, indices],
      position: [0, 0, 0],
      rotation: [0, 0, 0],
    }),
    undefined,
    [vertices, indices],
  )

  return <mesh ref={ref} visible={false} />
}