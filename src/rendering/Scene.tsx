import { useRef } from "react"
import * as THREE from "three"
import Player from "./Player"
import FollowCamera from "./FollowCamera"
import Environment from "./Environment"
import { Physics, usePlane } from "@react-three/cannon"

function GroundTest() {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
  }))

  return (
    <mesh ref={ref}>
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="green" />
    </mesh>
  )
}

export default function Scene() {
  const playerRef = useRef<THREE.Object3D | null>(null)

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} />

      <Physics gravity={[0, -9.82, 0]}>
        <GroundTest />
        <Environment />
        <Player ref={playerRef} />
      </Physics>

      {/* 🎥 ahora sí sigue al player */}
      <FollowCamera target={playerRef} />
    </>
  )
}
