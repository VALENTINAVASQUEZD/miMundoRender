import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useInput } from "../state/useInput"
import PlayerModel from "./PlayerModel"
import * as THREE from "three"
import { useSphere } from "@react-three/cannon"

const PLAYER_RADIUS = 0.55
const PLAYER_MODEL_SCALE = 0.42
const MAX_SPEED = 5
const ACCELERATION = 14
const DECELERATION = 18
const STOP_EPSILON = 0.05

const Player = forwardRef<THREE.Object3D | null>((_, externalRef) => {
  const { camera } = useThree()
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: [0, 3, 0],
    args: [PLAYER_RADIUS],
    linearDamping: 0.98,
    fixedRotation: true,
  }))

  useImperativeHandle(externalRef, () => ref.current, [ref])

  const verticalVelocity = useRef(0)
  const horizontalVelocity = useRef(new THREE.Vector2())
  const worldForward = useRef(new THREE.Vector3())
  const worldRight = useRef(new THREE.Vector3())
  const desiredDirection = useRef(new THREE.Vector3())
  const desiredVelocity = useRef(new THREE.Vector2())
  const worldUp = useRef(new THREE.Vector3(0, 1, 0))

  useEffect(() => {
    const unsubscribe = api.velocity.subscribe((currentVelocity) => {
      verticalVelocity.current = currentVelocity[1]
      horizontalVelocity.current.set(
        currentVelocity[0],
        currentVelocity[2]
      )
    })

    return unsubscribe
  }, [api.velocity])

  useFrame((_, delta) => {
    const { move, setMoving } = useInput.getState()
    const keys = window.keyState || {}

    let strafe = move.x
    let forward = move.y

    if (keys.w || keys.arrowup) forward += 1
    if (keys.s || keys.arrowdown) forward -= 1
    if (keys.d || keys.arrowright) strafe += 1
    if (keys.a || keys.arrowleft) strafe -= 1

    worldForward.current
      .set(0, 0, -1)
      .applyQuaternion(camera.quaternion)
    worldForward.current.setY(0)

    if (worldForward.current.lengthSq() === 0) {
      worldForward.current.set(0, 0, -1)
    } else {
      worldForward.current.normalize()
    }

    worldRight.current
      .crossVectors(worldForward.current, worldUp.current)
      .normalize()

    desiredDirection.current
      .copy(worldRight.current)
      .multiplyScalar(strafe)
      .addScaledVector(worldForward.current, forward)

    if (desiredDirection.current.lengthSq() > 1) {
      desiredDirection.current.normalize()
    }

    desiredVelocity.current.set(
      desiredDirection.current.x * MAX_SPEED,
      desiredDirection.current.z * MAX_SPEED
    )

    const blend =
      1 -
      Math.exp(
        -
          (desiredDirection.current.lengthSq() > 0
            ? ACCELERATION
            : DECELERATION) *
          delta
      )

    const nextX = THREE.MathUtils.lerp(
      horizontalVelocity.current.x,
      desiredVelocity.current.x,
      blend
    )
    const nextZ = THREE.MathUtils.lerp(
      horizontalVelocity.current.y,
      desiredVelocity.current.y,
      blend
    )

    const settledX = Math.abs(nextX) < STOP_EPSILON ? 0 : nextX
    const settledZ = Math.abs(nextZ) < STOP_EPSILON ? 0 : nextZ

    api.velocity.set(
      settledX,
      verticalVelocity.current,
      settledZ
    )

    const planarSpeed = Math.hypot(settledX, settledZ)
    setMoving(planarSpeed > 0.2)

    if (ref.current && planarSpeed > STOP_EPSILON) {
      const angle = Math.atan2(settledX, settledZ)

      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        angle,
        1 - Math.exp(-12 * delta)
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
