import { create } from "zustand"

export type PlayerState =
    | "idle"
    | "walking"
    | "running"
    | "jumping"
    | "falling"
    | "landing"
    | "dead"

type GameState = {
    // 🔹 estados existentes
    playerState: PlayerState
    previousState: PlayerState

    // 🔥 sistema de vida
    playerHealth: number
    maxHealth: number

    // 🔹 acciones
    setPlayerState: (state: PlayerState) => void

    // 🔥 gameplay
    damagePlayer: (amount: number) => void
    healPlayer: (amount: number) => void
    respawnPlayer: () => void // 🔥 NUEVO
}

export const useGameStore = create<GameState>((set) => ({
    // 🔹 estado inicial
    playerState: "idle",
    previousState: "idle",

    // 🔥 vida
    playerHealth: 100,
    maxHealth: 100,

    // 🔹 FSM (tu lógica intacta + segura)
    setPlayerState: (state) =>
        set((prev) => {
            // 🚫 no cambiar estado si está muerto
            if (prev.playerState === "dead") return prev

            // 🔥 permite landing aunque se repita
            if (prev.playerState === state && state !== "landing") {
                return prev
            }

            return {
                playerState: state,
                previousState: prev.playerState,
            }
        }),

    // 🔥 daño (con protección)
    damagePlayer: (amount) =>
        set((state) => {
            // 🚫 no recibir daño si ya está muerto
            if (state.playerState === "dead") return state

            const newHealth = Math.max(0, state.playerHealth - amount)

            return {
                playerHealth: newHealth,
                playerState:
                    newHealth === 0 ? "dead" : state.playerState,
            }
        }),

    // 🔥 curación
    healPlayer: (amount) =>
        set((state) => {
            if (state.playerState === "dead") return state

            return {
                playerHealth: Math.min(
                    state.maxHealth,
                    state.playerHealth + amount
                ),
            }
        }),

    // 🔥 RESPWAN (clave)
    respawnPlayer: () =>
        set((state) => ({
            playerHealth: state.maxHealth,
            playerState: "idle",
            previousState: "idle",
        })),
}))