import { useTrimesh } from "@react-three/cannon"
import * as THREE from "three"

type Props = {
  mesh: THREE.Mesh
}

export default function Collider({ mesh }: Props) {
  const geometry = mesh.geometry

  const vertices =
    geometry.attributes.position.array as Float32Array

  const indices =
    (geometry.index?.array as Uint16Array) ||
    new Uint16Array()

  const [ref] = useTrimesh(() => ({
    args: [vertices, indices],
    position: [
      mesh.position.x,
      mesh.position.y,
      mesh.position.z,
    ],
    rotation: [
      mesh.rotation.x,
      mesh.rotation.y,
      mesh.rotation.z,
    ],
    scale: [
      mesh.scale.x,
      mesh.scale.y,
      mesh.scale.z,
    ],
  }))

  return <mesh ref={ref} visible={false} />
}