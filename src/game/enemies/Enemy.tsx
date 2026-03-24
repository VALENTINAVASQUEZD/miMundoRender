import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import * as THREE from "three"
import { useSphere } from "@react-three/cannon"
import { useGameStore } from "../../state/useGameStore"

const SPEED = 2.5
const DETECTION_RADIUS = 8
const STOP_DISTANCE = 1.5

const ATTACK_DISTANCE = 1.6
const ATTACK_COOLDOWN = 1.2
const ROTATION_SPEED = 8

type EnemyState = "idle" | "chase" | "attack"

type EnemyProps = {
  playerRef: React.RefObject<THREE.Object3D | null>
  position?: [number, number, number]
}

export default function Enemy({
  playerRef,
  position = [5, 1, 5],
}: EnemyProps) {
  const [ref, api] = useSphere(() => ({
    type: "Dynamic",
    mass: 1,
    position,
    args: [0.5],
    linearDamping: 0.9,
    fixedRotation: true,
  }))

  const velocity = useRef(new THREE.Vector3())

  const enemyPos = useRef(new THREE.Vector3())
  const playerPos = useRef(new THREE.Vector3())
  const direction = useRef(new THREE.Vector3())

  const state = useRef<EnemyState>("idle")
  const attackTimer = useRef(0)

  // 🔥 conexión con el store
  const damagePlayer = useGameStore((s) => s.damagePlayer)
  const playerState = useGameStore((s) => s.playerState)

  useFrame((_, delta) => {
    if (!playerRef.current || !ref.current) return

    // 🚫 no atacar si el jugador está muerto
    if (playerState === "dead") return

    // posiciones
    ref.current.getWorldPosition(enemyPos.current)
    playerRef.current.getWorldPosition(playerPos.current)

    const distance = enemyPos.current.distanceTo(playerPos.current)

    // dirección hacia el jugador
    direction.current
      .copy(playerPos.current)
      .sub(enemyPos.current)
      .normalize()

    // cooldown
    if (attackTimer.current > 0) {
      attackTimer.current -= delta
    }

    // FSM
    if (distance < ATTACK_DISTANCE) {
      state.current = "attack"
    } else if (distance < DETECTION_RADIUS) {
      state.current = "chase"
    } else {
      state.current = "idle"
    }

    // comportamiento
    if (state.current === "attack") {
      velocity.current.set(0, 0, 0)

      if (attackTimer.current <= 0) {
        damagePlayer(10) // 🔥 daño real
        console.log("💥 Player takes damage")

        attackTimer.current = ATTACK_COOLDOWN
      }

    } else if (state.current === "chase") {
      if (distance > STOP_DISTANCE) {
        velocity.current.set(
          direction.current.x * SPEED,
          0,
          direction.current.z * SPEED
        )
      } else {
        velocity.current.set(0, 0, 0)
      }

    } else {
      velocity.current.set(0, 0, 0)
    }

    // aplicar movimiento
    api.velocity.set(
      velocity.current.x,
      0,
      velocity.current.z
    )

    // rotación suave
    if (velocity.current.lengthSq() > 0.001) {
      const angle = Math.atan2(
        velocity.current.x,
        velocity.current.z
      )

      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        angle,
        1 - Math.exp(-ROTATION_SPEED * delta)
      )
    }
  })

  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[0.5]} />
      <meshStandardMaterial color="red" />
    </mesh>
  )
}