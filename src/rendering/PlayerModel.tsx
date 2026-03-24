import { useGLTF, useAnimations } from "@react-three/drei"
import { useEffect, useLayoutEffect, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { useGameStore } from "../state/useGameStore"
import * as THREE from "three"

export default function PlayerModel({ scale = 1 }) {
  const group = useRef<THREE.Group>(null!)
  const currentAction = useRef<string | null>(null)

  const { scene, animations } = useGLTF("/models/player-opt.glb")
  const { actions } = useAnimations(animations, group)

  const playerState = useGameStore((s) => s.playerState)

  const hipXZRest = useRef<Map<string, { x: number; z: number }>>(new Map())

  useLayoutEffect(() => {
    const m = new Map<string, { x: number; z: number }>()
    scene.traverse((o) => {
      if (o.type !== "Bone") return
      if (o.name.includes("Hips")) {
        m.set(o.uuid, { x: o.position.x, z: o.position.z })
      }
    })
    hipXZRest.current = m
  }, [scene])

  useFrame(() => {
    scene.position.set(0, 0, 0)
    scene.traverse((o) => {
      const rest = hipXZRest.current.get(o.uuid)
      if (rest) {
        o.position.x = rest.x
        o.position.z = rest.z
      }
    })
  })

  useEffect(() => {
    if (!actions) return

    // 🔥 FIX CRÍTICO: desbloquear después de morir
    if (playerState !== "dead" && currentAction.current === "Death") {
      currentAction.current = null

      Object.values(actions).forEach((a) => {
        a?.stop()
      })
    }

    const play = (name: string) => {
      // 🔥 solo bloquear si sigue muerto
      if (currentAction.current === "Death" && playerState === "dead") return

      if (currentAction.current === name) return

      const next = actions[name]
      if (!next) return

      Object.values(actions).forEach((a) => {
        if (a !== next) a?.fadeOut(0.2)
      })

      next.reset()

      // 🔥 configuración especial Death
      if (name === "Death") {
        next.setLoop(THREE.LoopOnce, 1)
        next.clampWhenFinished = true
      } else {
        next.setLoop(THREE.LoopRepeat, Infinity)
      }

      next.fadeIn(0.2).play()

      currentAction.current = name
    }

    switch (playerState) {
      case "idle":
        play("Idle")
        break

      case "walking":
        play("Walking")
        break

      case "running":
        play("Running")
        break

      case "jumping":
        play("Jump")
        break

      case "falling":
        play("Jump")
        break

      case "landing":
        play("WalkJump")
        break

      case "dead":
        play("Death")
        break
    }
  }, [playerState, actions])

  return <primitive ref={group} object={scene} scale={scale} />
}