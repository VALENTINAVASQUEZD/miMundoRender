import "./index.css"
import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"

// 🔑 Objeto persistente
const keyState: Record<string, boolean> = {}

// Eventos: `e.key` (teclado distinto / idioma) + `e.code` (posición física QWERTY)
function setKeyDown(e: KeyboardEvent) {
  keyState[e.key.toLowerCase()] = true
  if (e.code) keyState[e.code] = true
}

function setKeyUp(e: KeyboardEvent) {
  keyState[e.key.toLowerCase()] = false
  if (e.code) keyState[e.code] = false
}

window.addEventListener("keydown", setKeyDown)
window.addEventListener("keyup", setKeyUp)

// 👇 Exponer globalmente
window.keyState = keyState

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
