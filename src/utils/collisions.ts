import * as THREE from "three"

export function checkBoxCollision(
  playerBox: THREE.Box3,
  obstacleBox: THREE.Box3
) {
  return playerBox.intersectsBox(obstacleBox)
}