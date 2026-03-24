import { useThree, useFrame } from "@react-three/fiber"
import { useRef } from "react"
import type { RefObject } from "react"
import * as THREE from "three"

type FollowCameraProps = {
  target: RefObject<THREE.Object3D | null>
}

const BACK_DIST = 7.2
const EYE_HEIGHT = 7
const FOCUS_RISE = 1.4

export default function FollowCamera({
  target,
}: FollowCameraProps) {
  const { camera } = useThree()

  const desiredPosition = useRef(new THREE.Vector3())
  const focusPoint = useRef(new THREE.Vector3())
  const currentLookAt = useRef(new THREE.Vector3())
  const flatForward = useRef(new THREE.Vector3())

  useFrame((_, delta) => {
    if (!target.current) return

    // Cannon solo escribe mesh.matrix; position/rotation del Object3D quedan obsoletos.
    target.current.updateMatrixWorld(true)
    focusPoint.current.setFromMatrixPosition(target.current.matrixWorld)
    focusPoint.current.y += FOCUS_RISE

    camera.getWorldDirection(flatForward.current)
    flatForward.current.y = 0
    if (flatForward.current.lengthSq() < 1e-8) {
      flatForward.current.set(0, 0, 1)
    } else {
      flatForward.current.normalize()
    }

    desiredPosition.current.set(
      focusPoint.current.x - flatForward.current.x * BACK_DIST,
      focusPoint.current.y + EYE_HEIGHT,
      focusPoint.current.z - flatForward.current.z * BACK_DIST,
    )

    const blend = 1 - Math.exp(-6 * delta)

    camera.position.lerp(desiredPosition.current, blend)
    currentLookAt.current.lerp(focusPoint.current, blend)
    camera.lookAt(currentLookAt.current)
  })

  return null
}
