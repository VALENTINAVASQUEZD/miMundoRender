import "./index.css"
import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"

// 🔑 Objeto persistente
const keyState: Record<string, boolean> = {}

// Eventos
window.addEventListener("keydown", (e) => {
  keyState[e.key.toLowerCase()] = true
})

window.addEventListener("keyup", (e) => {
  keyState[e.key.toLowerCase()] = false
})

// 👇 Exponer globalmente
;(window as any).keyState = keyState

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)