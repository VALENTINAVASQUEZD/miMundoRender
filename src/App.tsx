import { Canvas } from "@react-three/fiber"
import Scene from "./rendering/Scene"
import Joystick from "./ui/Joystick"
import { useInput } from "./state/useInput"

export default function App() {
  const setMove = useInput((s) => s.setMove)

  return (
    <>
      <Canvas
        style={{ width: "100vw", height: "100vh" }}
        camera={{ position: [0, 5, 10], fov: 75 }}
      >
        <Scene />
      </Canvas>

      <Joystick onMove={setMove} />
    </>
  )
}