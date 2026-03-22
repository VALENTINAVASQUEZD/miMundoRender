import { useGLTF, useAnimations } from "@react-three/drei"
import { useEffect, useRef } from "react"
import { useInput } from "../state/useInput"
import * as THREE from "three"

type PlayerModelProps = {
  scale?: number
}

export default function PlayerModel({
  scale = 1,
}: PlayerModelProps) {
  const group = useRef<THREE.Group>(null!)

  const { scene, animations } = useGLTF("/models/player-opt.glb")
  const { actions } = useAnimations(animations, group)

  // 🔥 ahora viene de Zustand
  const isMoving = useInput((s) => s.isMoving)

  useEffect(() => {
    //console.log(actions)
    // mirar qué animaciones tenemos disponibles
    //console.log(Object.keys(actions))
    if (!actions) return

    const idle = actions["Idle"]
    const walk = actions["Walking"]

    if (!idle || !walk) return

    // 🧠 evitar reinicios constantes
    if (isMoving) {
      if (!walk.isRunning()) {
        idle.fadeOut(0.2)
        walk.reset().fadeIn(0.2).play()
      }
    } else {
      if (!idle.isRunning()) {
        walk.fadeOut(0.2)
        idle.reset().fadeIn(0.2).play()
      }
    }
  }, [isMoving, actions])

  return <primitive ref={group} object={scene} scale={scale} />
}
