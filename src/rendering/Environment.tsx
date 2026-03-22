import { useGLTF } from "@react-three/drei"
import { useMemo } from "react"
import * as THREE from "three"
import Collider from "./Collider"

export default function Environment() {
  const { scene } = useGLTF("/models/environment.glb")

  const meshes = useMemo(() => {
    const list: THREE.Mesh[] = []

    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        list.push(child as THREE.Mesh)
      }
    })

    return list
  }, [scene])

  return (
    <>
      {/* 🌍 render visual */}
      <primitive object={scene} />

      {/* 🧱 colisiones reales */}
      {meshes.map((mesh, i) => (
        <Collider key={i} mesh={mesh} />
      ))}
    </>
  )
}