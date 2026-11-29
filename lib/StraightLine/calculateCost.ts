import type { TraceProblem } from "../types"
import { getSegmentObstaclePenetration } from "./getSegmentObstaclePenetration"
import { segSegDistSq } from "./segSegDistSq"
import type { TraceState } from "./types"

type XY = { x: number; y: number }

export const calculateCost = ({
  traces,
  problem,
}: {
  traces: TraceState[]
  problem: TraceProblem
}): number => {
  let total = 0
  const tSpacingSq = problem.preferredTraceToTraceSpacing ** 2
  const oSpacingSq = problem.preferredObstacleToTraceSpacing ** 2
  const b = problem.bounds
  const margin = 0.5

  for (let i = 0; i < traces.length; i++) {
    const t1 = traces[i]
    const segs1: Array<[XY, XY]> = []
    for (let idx = 0; idx < t1.points.length - 1; idx++) {
      segs1.push([t1.points[idx], t1.points[idx + 1]])
    }

    for (let k = 1; k < t1.points.length - 1; k++) {
      const p = t1.points[k]
      const distToEdge = Math.min(
        p.x - b.minX,
        b.maxX - p.x,
        p.y - b.minY,
        b.maxY - p.y,
      )
      if (distToEdge < margin) total += (margin - distToEdge) * 5000
    }

    for (let j = i + 1; j < traces.length; j++) {
      const t2 = traces[j]
      if (t1.networkId && t2.networkId && t1.networkId === t2.networkId)
        continue
      const segs2: Array<[XY, XY]> = []
      for (let idx = 0; idx < t2.points.length - 1; idx++) {
        segs2.push([t2.points[idx], t2.points[idx + 1]])
      }

      for (const [s1a, s1b] of segs1) {
        for (const [s2a, s2b] of segs2) {
          const d2 = segSegDistSq(s1a, s1b, s2a, s2b)
          if (d2 === 0) {
            total += 1000000
          } else if (d2 < tSpacingSq) {
            total += (tSpacingSq - d2) * 1000
          }
        }
      }
    }

    for (const obstacle of problem.obstacles) {
      if (
        t1.networkId &&
        obstacle.networkId &&
        t1.networkId === obstacle.networkId
      ) {
        continue
      }
      const obsSegs: ReadonlyArray<readonly [XY, XY]> =
        obstacle.outerSegments ?? [
          [
            { x: obstacle.minX, y: obstacle.minY },
            { x: obstacle.maxX, y: obstacle.minY },
          ],
          [
            { x: obstacle.maxX, y: obstacle.minY },
            { x: obstacle.maxX, y: obstacle.maxY },
          ],
          [
            { x: obstacle.maxX, y: obstacle.maxY },
            { x: obstacle.minX, y: obstacle.maxY },
          ],
          [
            { x: obstacle.minX, y: obstacle.maxY },
            { x: obstacle.minX, y: obstacle.minY },
          ],
        ]
      for (const [s1a, s1b] of segs1) {
        const penetration = getSegmentObstaclePenetration({
          segmentStart: s1a,
          segmentEnd: s1b,
          obstacle,
        })
        if (penetration > 0) {
          total += 1000000 + penetration * 10000
        }
        for (const [o1, o2] of obsSegs) {
          const d2 = segSegDistSq(s1a, s1b, o1, o2)
          if (d2 < oSpacingSq) total += (oSpacingSq - d2) * 100
        }
      }
    }
  }
  return total
}
