import { useRef } from "react"
import * as THREE from "three"
import Player from "./Player"
import FollowCamera from "./FollowCamera"
import Environment from "./Environment"
import { Physics } from "@react-three/cannon"
import Enemy from "../game/enemies/Enemy"
import VoidParticles from "./VoidParticles"
//import { OrbitControls } from "@react-three/drei"


export default function Scene() {
  const playerRef = useRef<THREE.Object3D | null>(null)
  

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} />
      <VoidParticles />
      <color attach="background" args={["#050510"]} />
      <fog attach="fog" args={["#050510", 10, 50]} />
      <Physics
        gravity={[0, -9.82, 0]}
        iterations={22}
        maxSubSteps={5}
        defaultContactMaterial={{
          friction: 0,
          contactEquationStiffness: 1e8,
          contactEquationRelaxation: 2,
        }}
      >
        <Environment />
        <Player ref={playerRef} />
        <Enemy playerRef={playerRef} position={[5, 1, 5]} />
      </Physics>

      <FollowCamera target={playerRef} />
      {/*<OrbitControls />*/}
    </>
  )
}