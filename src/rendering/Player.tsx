import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"
import { useFrame } from "@react-three/fiber"
import { useInput } from "../state/useInput"
import PlayerModel from "./PlayerModel"
import * as THREE from "three"
import { useSphere } from "@react-three/cannon"


const PLAYER_RADIUS = 0.55
const PLAYER_MODEL_SCALE = 0.42


const Player = forwardRef<THREE.Object3D | null>((_, externalRef) => {
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: [0, 3, 0],
    args: [PLAYER_RADIUS],
    linearDamping: 0.9,
    fixedRotation: true,
  }))

  useImperativeHandle(
    externalRef,
    () => ref.current,
    [ref]
  )

  const verticalVelocity = useRef(0)

  useEffect(() => {
    const unsubscribe = api.velocity.subscribe((currentVelocity) => {
      verticalVelocity.current = currentVelocity[1]
    })

    return unsubscribe
  }, [api.velocity])

  useFrame(() => {
    const speed = 5
    const velocity = new THREE.Vector3()

    velocity.set(0, 0, 0)

    const { move, setMoving } = useInput.getState()

    velocity.x += move.x * speed
    velocity.z += -move.y * speed

    const keys = window.keyState || {}

    if (keys["w"]) velocity.z -= speed
    if (keys["s"]) velocity.z += speed
    if (keys["a"]) velocity.x -= speed
    if (keys["d"]) velocity.x += speed

    if (velocity.length() > 0) {
      velocity.normalize().multiplyScalar(speed)
    }

    api.velocity.set(
      velocity.x,
      verticalVelocity.current,
      velocity.z
    )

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
      <group position={[0, -PLAYER_RADIUS, 0]}>
        <PlayerModel scale={PLAYER_MODEL_SCALE} />
      </group>
    </mesh>
  )
})

export default Player
