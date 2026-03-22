import { create } from "zustand"

type InputState = {
  move: { x: number; y: number }
  isMoving: boolean

  setMove: (x: number, y: number) => void
  setMoving: (value: boolean) => void
}

export const useInput = create<InputState>((set) => ({
  move: { x: 0, y: 0 },
  isMoving: false,

  setMove: (x, y) =>
    set({ move: { x, y } }),

  setMoving: (value) =>
    set({ isMoving: value }),
}))