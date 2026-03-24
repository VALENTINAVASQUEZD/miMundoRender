import { Canvas } from "@react-three/fiber"
import { Suspense, Component, type ErrorInfo, type ReactNode } from "react"
import Scene from "./rendering/Scene"
import Joystick from "./ui/Joystick"
import { useInput } from "./state/useInput"
import HealthBar from "./ui/HealthBar"

type BoundaryState = { err: Error | null }

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { err: null }

  static getDerivedStateFromError(err: Error): BoundaryState {
    return { err }
  }

  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error("Canvas 3D:", err, info.componentStack)
  }

  render() {
    if (this.state.err) {
      return (
        <div
          style={{
            padding: 24,
            color: "#b91c1c",
            fontFamily: "system-ui, sans-serif",
            maxWidth: 560,
          }}
        >
          <h1 style={{ fontSize: 18, margin: "0 0 12px" }}>
            Error al iniciar el juego 3D
          </h1>
          <pre
            style={{
              fontSize: 13,
              whiteSpace: "pre-wrap",
              margin: 0,
              opacity: 0.9,
            }}
          >
            {this.state.err.message}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}

function CanvasLoader() {
  return (
    <mesh position={[0, 1, 0]}>
      <boxGeometry args={[0.35, 0.35, 0.35]} />
      <meshBasicMaterial color="#64748b" wireframe />
    </mesh>
  )
}

export default function App() {
  const setMove = useInput((s) => s.setMove)

  return (
    <>
    <HealthBar />
      <CanvasErrorBoundary>
        <Canvas
          tabIndex={0}
          style={{ width: "100vw", height: "100vh", outline: "none" }}
          camera={{ position: [0, 5, 10], fov: 75 }}
          onPointerDown={(e) => {
            ;(e.target as HTMLCanvasElement)?.focus?.()
          }}
        >
          <Suspense fallback={<CanvasLoader />}>
            <Scene />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>

      <Joystick onMove={setMove} />
    </>
  )
}