import { useGLTF } from "@react-three/drei"
import { useMemo } from "react"
import * as THREE from "three"
import Collider from "./Collider"

export default function Environment() {
  const { scene } = useGLTF("/models/Plano_correcto.glb")

  const geometries = useMemo(() => {
    const result: THREE.BufferGeometry[] = []

    scene.updateMatrixWorld(true)

    scene.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return

      const mesh = child as THREE.Mesh
      //console.log("MESH:", mesh.name)

      const geo = mesh.geometry as THREE.BufferGeometry
      if (!geo || !geo.attributes?.position) return

      const cloned = geo.clone()
      cloned.applyMatrix4(mesh.matrixWorld)

      result.push(cloned)
    })

    return result
  }, [scene])

  return (
    <>
      <primitive object={scene} />

      {/* 🔥 collider por pieza */}
      {geometries.map((geo, i) => (
        <Collider key={i} geometry={geo} />
      ))}
    </>
  )
}