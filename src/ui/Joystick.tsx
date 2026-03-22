import { useRef, useState } from "react"

type JoystickProps = {
  onMove: (x: number, y: number) => void
}

export default function Joystick({
  onMove,
}: JoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleMove = (clientX: number, clientY: number) => {
    if (!baseRef.current) return

    const rect = baseRef.current.getBoundingClientRect()

    const x = clientX - (rect.left + rect.width / 2)
    const y = clientY - (rect.top + rect.height / 2)

    const max = rect.width / 2
    const dx = Math.max(-max, Math.min(max, x)) / max
    const dy = Math.max(-max, Math.min(max, y)) / max

    onMove(dx, dy)
  }

  return (
    <div
      ref={baseRef}

      // 📱 TOUCH
      onTouchStart={() => setDragging(true)}
      onTouchMove={(e) => {
        if (!dragging) return
        const touch = e.touches[0]
        handleMove(touch.clientX, touch.clientY)
      }}
      onTouchEnd={() => {
        setDragging(false)
        onMove(0, 0)
      }}

      // 🖥️ MOUSE (NUEVO)
      onMouseDown={() => setDragging(true)}
      onMouseMove={(e) => {
        if (!dragging) return
        handleMove(e.clientX, e.clientY)
      }}
      onMouseUp={() => {
        setDragging(false)
        onMove(0, 0)
      }}
      onMouseLeave={() => {
        setDragging(false)
        onMove(0, 0)
      }}

      style={{
        position: "fixed",
        bottom: 40,
        left: 40,
        width: 100,
        height: 100,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.3)",
        touchAction: "none",
        cursor: "pointer",
      }}
    />
  )
}
