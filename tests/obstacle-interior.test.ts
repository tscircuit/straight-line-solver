import { expect, test } from "bun:test"
import { StraightLineSolver } from "../lib"

test("routes same-side U-bends and double-45 traces around solid obstacle interiors while allowing same-network obstacles", () => {
  const uBendSolver = new StraightLineSolver({
    bounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
    waypointPairs: [
      { start: { x: 20, y: 50 }, end: { x: 80, y: 50 }, networkId: "net1" },
    ],
    obstacles: [
      { minX: 10, maxX: 90, minY: 30, maxY: 50, center: { x: 50, y: 40 } },
    ],
    preferredTraceToTraceSpacing: 2,
    preferredObstacleToTraceSpacing: 2,
  })
  uBendSolver.solve()
  expect(uBendSolver.solved).toBe(true)
  const uBendMidpoints = uBendSolver.outputTraces[0]?.points.slice(1, -1) ?? []
  expect(uBendMidpoints.length).toBeGreaterThan(0)
  for (const pt of uBendMidpoints) {
    expect(pt.y).toBeGreaterThan(50)
  }

  const centralObstacleSolver = new StraightLineSolver({
    bounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
    waypointPairs: [
      { start: { x: 10, y: 50 }, end: { x: 90, y: 80 }, networkId: "n1" },
    ],
    obstacles: [
      { minX: 35, maxX: 65, minY: 55, maxY: 90, center: { x: 50, y: 72.5 } },
    ],
    preferredTraceToTraceSpacing: 2,
    preferredObstacleToTraceSpacing: 2,
  })
  centralObstacleSolver.solve()
  expect(centralObstacleSolver.solved).toBe(true)
  const escapedPoints = centralObstacleSolver.outputTraces[0]?.points ?? []
  expect(escapedPoints[1]?.y).toBeLessThanOrEqual(53.5)

  const sameNetSolver = new StraightLineSolver({
    bounds: { minX: 0, maxX: 100, minY: 0, maxY: 100 },
    waypointPairs: [
      { start: { x: 20, y: 50 }, end: { x: 80, y: 50 }, networkId: "pad_net" },
    ],
    obstacles: [
      {
        minX: 10,
        maxX: 90,
        minY: 50,
        maxY: 70,
        center: { x: 50, y: 60 },
        networkId: "pad_net",
      },
      {
        minX: 10,
        maxX: 90,
        minY: 30,
        maxY: 50,
        center: { x: 50, y: 40 },
        networkId: "other_net",
      },
    ],
    preferredTraceToTraceSpacing: 2,
    preferredObstacleToTraceSpacing: 2,
  })
  sameNetSolver.solve()
  expect(sameNetSolver.outputTraces[0]?.points[1]?.y).toBeGreaterThan(50)
})
