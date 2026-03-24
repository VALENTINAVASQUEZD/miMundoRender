import { useGameStore } from "../state/useGameStore"

export default function HealthBar() {
  const health = useGameStore((s) => s.playerHealth)
  const maxHealth = useGameStore((s) => s.maxHealth)

  const percentage = (health / maxHealth) * 100

  // 🔥 color dinámico
  let color = "#22c55e" // verde

  if (percentage < 60) color = "#eab308" // amarillo
  if (percentage < 30) color = "#ef4444" // rojo
  console.log("Health UI:", health)
  return (
    <div style={styles.container}>
      <div style={styles.barBackground}>
        <div
          style={{
            ...styles.barFill,
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>

      <div style={styles.text}>
        {health} / {maxHealth}
      </div>
    </div>
  )
}

const styles = {
  container: {
    position: "absolute" as const,
    top: 20,
    left: 20,
    width: 200,
    zIndex: 1000,
    fontFamily: "sans-serif",
    color: "white",
  },

  barBackground: {
    width: "100%",
    height: 20,
    backgroundColor: "#222",
    border: "2px solid #555",
    borderRadius: 6,
    overflow: "hidden",
  },

  barFill: {
    height: "100%",
    transition: "width 0.2s ease",
  },

  text: {
    marginTop: 4,
    fontSize: 14,
    textAlign: "center" as const,
  },
}