import {
    forwardRef,
    useCallback,
    useEffect,
    useRef,
} from "react"
import type { MutableRefObject, Ref } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { useInput } from "../state/useInput"
import { useGameStore } from "../state/useGameStore"
import PlayerModel from "./PlayerModel"
import * as THREE from "three"
import { useSphere } from "@react-three/cannon"

export const PLAYER_RADIUS = 0.55
const PLAYER_MODEL_SCALE = 0.42
const MAX_SPEED = 5
const ACCELERATION = 14
const DECELERATION = 18
const STOP_EPSILON = 0.05
const JUMP_FORCE = 6

const COYOTE_TIME = 0.12
const JUMP_BUFFER_TIME = 0.15
const RESPAWN_DELAY = 2
const VOID_Y_LIMIT = -10

function assignRef<T>(ref: Ref<T> | null, value: T | null) {
    if (!ref) return
    if (typeof ref === "function") ref(value)
    else (ref as MutableRefObject<T | null>).current = value
}

export type PlayerProps = {
    spawnY?: number
}

const Player = forwardRef<THREE.Object3D | null, PlayerProps>(
    ({ spawnY = PLAYER_RADIUS + 0.25 }, externalRef) => {
        const { camera } = useThree()

        const setPlayerState = useGameStore((s) => s.setPlayerState)
        const respawnPlayer = useGameStore((s) => s.respawnPlayer)
        const currentState = useGameStore((s) => s.playerState)

        const [physicsRef, api] = useSphere(() => ({
            type: "Dynamic",
            mass: 1,
            position: [0, spawnY, 0],
            args: [PLAYER_RADIUS],
            linearDamping: 0.06,
            fixedRotation: true,
            allowSleep: false,
            material: { friction: 0 },
        }))

        const modelGroupRef = useRef<THREE.Group>(null)

        const setMeshRef = useCallback(
            (node: THREE.Mesh | null) => {
                assignRef(physicsRef, node)
                assignRef(externalRef, node)
            },
            [physicsRef, externalRef]
        )

        const planarVelocity = useRef(new THREE.Vector2())
        const verticalVelocity = useRef(0)

        const isGrounded = useRef(false)
        const wasGrounded = useRef(false)

        const prevJumpKey = useRef(false)

        const coyoteTimer = useRef(0)
        const jumpBufferTimer = useRef(0)
        const respawnTimer = useRef(0)

        const hasFallen = useRef(false) // 🔥 FIX VOID

        const worldForward = useRef(new THREE.Vector3())
        const worldRight = useRef(new THREE.Vector3())
        const desiredDirection = useRef(new THREE.Vector3())
        const desiredVelocity = useRef(new THREE.Vector2())
        const worldUp = useRef(new THREE.Vector3(0, 1, 0))
        const playerPosition = useRef(new THREE.Vector3())

        useEffect(() => {
            return api.velocity.subscribe((v) => {
                verticalVelocity.current = v[1]
            })
        }, [api.velocity])

        useFrame((_, delta) => {
            // 🔥 VOID CHECK (corregido)
            if (physicsRef.current) {
                physicsRef.current.getWorldPosition(playerPosition.current)

                if (
                    playerPosition.current.y < VOID_Y_LIMIT &&
                    !hasFallen.current &&
                    currentState !== "dead"
                ) {
                    hasFallen.current = true

                    const { damagePlayer } = useGameStore.getState()
                    damagePlayer(999)

                    return
                }
            }

            const { move } = useInput.getState()
            const keys = window.keyState || {}

            // 🔥 RESPAWN SYSTEM
            if (currentState === "dead") {
                respawnTimer.current += delta

                api.velocity.set(0, 0, 0)

                if (respawnTimer.current >= RESPAWN_DELAY) {
                    respawnTimer.current = 0

                    api.position.set(0, spawnY, 0)
                    api.velocity.set(0, 0, 0)

                    coyoteTimer.current = 0
                    jumpBufferTimer.current = 0
                    planarVelocity.current.set(0, 0)

                    isGrounded.current = false
                    wasGrounded.current = false

                    // 🔥 reset void
                    hasFallen.current = false

                    respawnPlayer()
                }

                return
            }

            let strafe = move.x
            let forward = move.y

            if (keys.w || keys.KeyW || keys.arrowup || keys.ArrowUp) forward += 1
            if (keys.s || keys.KeyS || keys.arrowdown || keys.ArrowDown) forward -= 1
            if (keys.d || keys.KeyD || keys.arrowright || keys.ArrowRight) strafe += 1
            if (keys.a || keys.KeyA || keys.arrowleft || keys.ArrowLeft) strafe -= 1

            const jumpPressed = keys.Space
            const jumpJustPressed = jumpPressed && !prevJumpKey.current

            if (jumpJustPressed) {
                jumpBufferTimer.current = JUMP_BUFFER_TIME
            }

            prevJumpKey.current = jumpPressed

            worldForward.current.set(0, 0, -1).applyQuaternion(camera.quaternion)
            worldForward.current.setY(0).normalize()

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
                    -(
                        desiredDirection.current.lengthSq() > 0
                            ? ACCELERATION
                            : DECELERATION
                    ) * delta
                )

            const nextX = THREE.MathUtils.lerp(
                planarVelocity.current.x,
                desiredVelocity.current.x,
                blend
            )

            const nextZ = THREE.MathUtils.lerp(
                planarVelocity.current.y,
                desiredVelocity.current.y,
                blend
            )

            const settledX = Math.abs(nextX) < STOP_EPSILON ? 0 : nextX
            const settledZ = Math.abs(nextZ) < STOP_EPSILON ? 0 : nextZ

            planarVelocity.current.set(settledX, settledZ)

            isGrounded.current = Math.abs(verticalVelocity.current) < 0.1

            if (jumpBufferTimer.current > 0) {
                jumpBufferTimer.current -= delta
            }

            if (isGrounded.current) {
                coyoteTimer.current = COYOTE_TIME
            } else {
                coyoteTimer.current -= delta
            }

            let nextVy = verticalVelocity.current

            const canJump =
                coyoteTimer.current > 0 &&
                jumpBufferTimer.current > 0

            if (canJump) {
                nextVy = JUMP_FORCE
                jumpBufferTimer.current = 0
                coyoteTimer.current = 0
            }

            api.angularVelocity.set(0, 0, 0)
            api.velocity.set(settledX, nextVy, settledZ)

            const speed = Math.hypot(settledX, settledZ)
            if (speed > STOP_EPSILON) api.wakeUp()

            const grounded = isGrounded.current
            const justLanded = !wasGrounded.current && grounded

            let state: any = "idle"

            if (!grounded) {
                if (nextVy > 0.1) state = "jumping"
                else state = "falling"
            } else if (justLanded) {
                state = "landing"
            } else if (speed > 0.1) {
                state = "walking"
            } else {
                state = "idle"
            }

            setPlayerState(state)
            wasGrounded.current = grounded

            const model = modelGroupRef.current
            if (model && speed > STOP_EPSILON) {
                const angle = Math.atan2(settledX, settledZ)
                model.rotation.y = THREE.MathUtils.lerp(
                    model.rotation.y,
                    angle,
                    1 - Math.exp(-12 * delta)
                )
            }
        }, -1)

        return (
            <mesh ref={setMeshRef}>
                <group ref={modelGroupRef} position={[0, -PLAYER_RADIUS, 0]}>
                    <PlayerModel scale={PLAYER_MODEL_SCALE} />
                </group>
            </mesh>
        )
    }
)

export default Player