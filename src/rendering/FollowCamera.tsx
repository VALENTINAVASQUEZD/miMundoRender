import { useThree, useFrame } from "@react-three/fiber"
import { useRef } from "react"
import type { RefObject } from "react"
import * as THREE from "three"

type FollowCameraProps = {
  target: RefObject<THREE.Object3D | null>
}

export default function FollowCamera({
  target,
}: FollowCameraProps) {
  const { camera } = useThree()

  const cameraOffset = useRef(new THREE.Vector3(0, 4.6, 7.2))
  const desiredPosition = useRef(new THREE.Vector3())
  const focusPoint = useRef(new THREE.Vector3())
  const currentLookAt = useRef(new THREE.Vector3())
  const focusOffset = useRef(new THREE.Vector3(0, 1.4, 0))

  useFrame((_, delta) => {
    if (!target.current) return

    focusPoint.current
      .copy(target.current.position)
      .add(focusOffset.current)

    desiredPosition.current
      .copy(focusPoint.current)
      .add(cameraOffset.current)

    const blend = 1 - Math.exp(-6 * delta)

    camera.position.lerp(desiredPosition.current, blend)
    currentLookAt.current.lerp(focusPoint.current, blend)
    camera.lookAt(currentLookAt.current)
  })

  return null
}
