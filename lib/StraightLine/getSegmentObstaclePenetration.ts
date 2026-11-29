import type { Obstacle } from "../types"

type XY = { x: number; y: number }

export const getSegmentObstaclePenetration = ({
  segmentStart,
  segmentEnd,
  obstacle,
}: {
  segmentStart: XY
  segmentEnd: XY
  obstacle: Obstacle
}): number => {
  const dx = segmentEnd.x - segmentStart.x
  const dy = segmentEnd.y - segmentStart.y
  let tEnter = 0
  let tExit = 1

  const planes: Array<[number, number]> = [
    [-dx, segmentStart.x - obstacle.minX],
    [dx, obstacle.maxX - segmentStart.x],
    [-dy, segmentStart.y - obstacle.minY],
    [dy, obstacle.maxY - segmentStart.y],
  ]

  for (const [p, q] of planes) {
    if (Math.abs(p) <= 1e-12) {
      if (q <= 0) return 0
      continue
    }
    const ratio = q / p
    if (p < 0) {
      if (ratio > tEnter) tEnter = ratio
    } else if (ratio < tExit) {
      tExit = ratio
    }
    if (tEnter >= tExit) return 0
  }

  if (tExit - tEnter <= 1e-9) return 0

  const midT = (tEnter + tExit) / 2
  const midX = segmentStart.x + dx * midT
  const midY = segmentStart.y + dy * midT
  const xDepth = Math.min(midX - obstacle.minX, obstacle.maxX - midX)
  const yDepth = Math.min(midY - obstacle.minY, obstacle.maxY - midY)
  if (xDepth <= 0 || yDepth <= 0) return 0

  const chordLength = Math.hypot(dx, dy) * (tExit - tEnter)
  return xDepth + yDepth + chordLength
}
