import { useThree, useFrame } from "@react-three/fiber"
import * as THREE from "three"

export default function FollowCamera({ target }: any) {
  const { camera } = useThree()

  const offset = new THREE.Vector3(0, 5, 8)
  const desiredPosition = new THREE.Vector3()

  useFrame(() => {
    if (!target?.current) return

    // 📍 usar solo posición (seguro)
    desiredPosition
      .copy(target.current.position)
      .add(offset)

    camera.position.lerp(desiredPosition, 0.1)

    camera.lookAt(target.current.position)
  })

  return null
}