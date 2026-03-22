import { useThree, useFrame } from "@react-three/fiber"
import { useMemo } from "react"
import type { RefObject } from "react"
import * as THREE from "three"

type FollowCameraProps = {
  target: RefObject<THREE.Object3D | null>
}

export default function FollowCamera({
  target,
}: FollowCameraProps) {
  const { camera } = useThree()

  const offset = useMemo(() => new THREE.Vector3(0, 5, 8), [])
  const desiredPosition = useMemo(
    () => new THREE.Vector3(),
    []
  )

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
