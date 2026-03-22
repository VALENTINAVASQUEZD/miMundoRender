import { forwardRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useInput } from "../state/useInput"
import PlayerModel from "./PlayerModel"
import * as THREE from "three"
import { useSphere } from "@react-three/cannon"

const Player = forwardRef<THREE.Mesh>((_, externalRef) => {
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: [0, 5, 0],
    args: [1],
    linearDamping: 0.9,
    fixedRotation: true,
  }))

  // 🔥 conectar ref externo
  if (externalRef) {
    ;(externalRef as any).current = ref.current
  }

  const velocity = new THREE.Vector3()

  useFrame(() => {
    const speed = 5

    velocity.set(0, 0, 0)

    const { move, setMoving } = useInput.getState()

    velocity.x += move.x * speed
    velocity.z += -move.y * speed

    const keys = (window as any).keyState || {}

    if (keys["w"]) velocity.z -= speed
    if (keys["s"]) velocity.z += speed
    if (keys["a"]) velocity.x -= speed
    if (keys["d"]) velocity.x += speed

    if (velocity.length() > 0) {
      velocity.normalize().multiplyScalar(speed)
    }

    api.velocity.set(velocity.x, 0, velocity.z)

    setMoving(velocity.length() > 0.1)

    if (ref.current && velocity.length() > 0.01) {
      const angle = Math.atan2(velocity.x, velocity.z)

      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        angle,
        0.2
      )
    }
  })

  return (
    <mesh ref={ref}>
      <PlayerModel />
    </mesh>
  )
})

export default Player