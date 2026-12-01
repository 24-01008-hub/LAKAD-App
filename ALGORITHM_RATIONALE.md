# Why LAKAD Uses a Greedy Least-Time Algorithm

## 1. Short answer

LAKAD models the campus map's drawn lines as a **weighted, undirected road graph**: named junctions, intersection points, and building access points are nodes; each line segment between adjacent junctions is an edge. The objective is **least walking time**, not merely shortest physical distance or fewest hops.

The 13 black road lines traced from the map image in `EDGES` are expanded into 28 routable road segments by `src/data/campusGeo.ts`. Building access points are snapped onto those lines, so the route starts, turns, and ends on the roads only. A road's nonnegative `minutes` cost is distributed across its drawn segments by length, and slower corridors keep their explicit time overrides.

Implementation: `src/data/pathfinding.ts` (`findShortestPath`, `lowestScore`) runs Dijkstra over `SEGMENTS` from `src/data/graph.ts`. Map geometry lives in `src/data/campusGeo.ts` (`WALKWAY_LINES`, `ROAD_SEGMENT_GEOMETRIES`).

---

## 2. What changed from the old pathfinder

The earlier version minimized Euclidean distance. That answered "which path is geometrically shortest?", but not "which path gets me there fastest?"

The current version:

1. Weights each edge by **walking minutes**.
2. Skips road segments whose parent walkway `edgeKey` is in the admin-managed `closedEdges` set.
3. Skips non-accessible edges when `accessibleOnly` is enabled.
4. Blocks all routing when `campusClosed` is true due to a manual override, a scheduled closed weekday, or a holiday.
5. Returns `minutes`, `distanceMeters`, `steps`, `accessible`, and a `reason` when no route exists.

The same result type is used by the home pathfinder, map, service planner, and place details, so the rule set is applied consistently.

---

## 3. What "greedy" means here

A greedy algorithm makes the best-looking local choice and does not reconsider it later.

In LAKAD the local choice is:

> Pick the unsettled node with the smallest known walking time from the start.

That is `lowestScore()` in `src/data/pathfinding.ts`. After selecting it, the algorithm relaxes neighbors:

```
candidate = minutes[current] + edgeMinutes(current, neighbor)
if candidate < minutes[neighbor]:
    minutes[neighbor] = candidate
    cameFrom[neighbor] = current
```

This is greedy **and** correct because all edge times are nonnegative. A naive greedy search that only looked toward the destination could take a slower detour. Dijkstra's greedy choice is measured from the start, and relaxation keeps revising estimates until the optimum is proven.

---

## 4. Admin-controlled conditions

Route validity depends on the active schedule:

- `closedDays`: weekdays when campus navigation is closed. All days start open and only close after an admin toggles them.
- `holidays`: ISO dates when campus navigation is closed.
- `campusClosed`: manual "no office hours / campus closed" override.
- `closures`: per-walkway rules with reason and weekday list. No rules are enabled by default; admins add and toggle them.
- `accessibleOnly`: avoids edges where `accessible: false`.

These are managed in `src/pages/Admin.tsx`, stored by Zustand persist in `src/store/useRouteScheduleStore.ts`, and converted into pure `RouteOptions` by `getScheduleStatus()` in `src/data/schedule.ts`. The pathfinder itself receives plain options and does not read the UI store, which keeps it testable and reusable.

The map draws the road lines faintly beneath the route, and closed walkways are drawn as flashing red dashed lines along their full drawn path, so users can see why a route was avoided.

---

## 5. Comparison with other algorithms

| Algorithm | Finds least-time path? | Handles weights? | Typical complexity | Why it was not chosen |
| --- | --- | --- | --- | --- |
| **Dijkstra with relaxation (chosen)** | Yes, guaranteed | Yes, nonnegative | `O(V² + E)` with linear min-scan | Optimal, simple, fast for 28 nodes/28 road segments. |
| **BFS** | No | No; treats every edge as 1 hop | `O(V + E)` | Would minimize turns, not walking time. |
| **DFS** | No | Traverses weights but does not optimize | `O(V + E)` | Can return a long meandering path. |
| **Naive greedy best-first** | No | Yes | Depends on frontier | Straight-line-to-goal heuristics can be misled by detours. |
| **A*** | Yes, with admissible heuristic | Yes | `O((V+E) log V)` | Correct but unnecessary bookkeeping at this graph size. |
| **Bellman–Ford** | Yes | Yes, including negatives | `O(VE)` | Walking times are never negative. |
| **Floyd–Warshall** | Yes, all pairs | Yes | `O(V³)` | Solves a larger problem than one start/destination query. |
| **Prim / Kruskal** | No | Yes | `O(E log V)` | Builds a spanning tree, not a route between two stops. |

### BFS vs Dijkstra

BFS would pick the route with the fewest segments. A two-segment detour can still take longer than four short segments. Since LAKAD now promises the **least time**, hop count is the wrong objective.

### A* vs Dijkstra

A straight-line heuristic is admissible because road times are based on distance, so A* would also be correct. But with only 28 road nodes, the linear-scan Dijkstra implementation is already effectively instantaneous. A priority queue and heuristic would add code without a visible benefit. A* with a binary heap is the natural upgrade if the graph grows to thousands of nodes.

---

## 6. Correctness intuition

1. The start node has time `0`; all others start at infinity.
2. Let `u` be the frontier node with the smallest known time. Any alternative route to `u` must pass through another unsettled node `v`.
3. Since `time[v] >= time[u]` and every remaining edge adds a nonnegative time, that alternative cannot be faster.
4. Therefore `time[u]` is final when selected. When the goal is selected, its time is the true minimum among currently usable edges.

Closed and inaccessible edges are removed before relaxation, so the guarantee applies to the **available** network. If removals disconnect the start from the goal, the result is `found: false` with an explanatory `reason`.

---

## 7. Complexity in LAKAD's numbers

- `V = 28`, `E = 28` undirected road segments (56 directed neighbor checks).
- `lowestScore()` scans at most 28 frontier entries per iteration.
- Worst case is about 784 comparisons plus 56 neighbor checks.
- Memory is `O(V + E)` for maps, parent pointers, and the frontier.
- `elapsedMs` is measured with `performance.now()` and displayed in the UI.

A binary heap would reduce the bound to `O((V+E) log V)`, but the simple linear scan is clearer and fast enough.

---

## 8. Service paths

The service planner reuses the same least-time call for each leg:

1. `estimateService()` resolves a multi-stop workflow such as Enrollment.
2. Each leg calls `findShortestPath(previous, next, options)`.
3. `mergeLegs()` concatenates the paths and sums `minutes` and `distanceMeters`.
4. Queue presets scale only counter time: Light `0.6x`, Normal `1x`, Heavy `2.4x`.
5. If any leg is blocked, the timeline shows the route reason instead of pretending the trip is available.

This keeps navigation logic and queue-time estimation separate while still producing one continuous route on the map.

---

## 9. When the decision would change

| Scenario | Better choice |
| --- | --- |
| Campus graph grows to thousands of nodes | A* with binary heap and admissible heuristic |
| Live crowd costs change frequently | Dijkstra with dynamic weights and caching |
| Negative or reward-like costs are introduced | Bellman–Ford or Johnson's algorithm |
| Many-to-many route table is needed offline | Floyd–Warshall or repeated Dijkstra with caching |
| Travel time depends on direction or turns | Time-expanded graph or specialized routing model |

None of these conditions currently apply, so greedy Dijkstra remains the best fit.

---

## 10. Presentation-ready recitation

> "We use Dijkstra's algorithm because LAKAD is a least-time campus pathfinder built on a weighted graph traced from the black road lines on the campus map. The 13 mapped road lines are split at crossings into 28 road segments, and building access points are snapped onto those lines, so the path is drawn only on the roads. Every segment has a nonnegative walking-time cost, so at each step we greedily expand the node with the smallest known time from the start, relax its neighbors, and reconstruct the path through parent pointers. That greedy choice is provably optimal for nonnegative weights. Before search, we remove roads closed by the admin, honor admin-enabled campus closures, and skip non-accessible links when step-free routing is enabled. BFS would minimize turns, DFS gives no guarantee, and Bellman–Ford or Floyd–Warshall solve heavier problems than we need. A* would be correct but adds complexity with almost no gain at this graph size. The same call is reused for every leg of multi-stop service workflows, while queue levels only adjust counter time."

---

## 11. Code references

- `src/data/campusGeo.ts` — drawn walkway lines, junction splitting, road segments, pixel-to-map conversion.
- `src/data/graph.ts` — routable segments, logical walkways, labels, walking-time defaults, accessibility flags, edge keys.
- `src/data/pathfinding.ts` — `findShortestPath`, `lowestScore`, route result construction.
- `src/data/schedule.ts` — status resolution for closures, holidays, and accessibility options.
- `src/store/useRouteScheduleStore.ts` — persisted admin controls and `useRouteScheduleStatus`.
- `src/pages/Admin.tsx` — admin UI for schedule, walkway closures, and live route preview.
- `src/pages/ExploreHome.tsx` — student pathfinder form and least-time results.
- `src/pages/MapPage.tsx` — Leaflet map, route drawing, closure warnings.
- `src/components/CampusMap.tsx` — route line and closed-walkway overlays.
- `src/data/servicePaths.ts` — multi-stop service routes and queue estimates.
- `LAKAD_APP_DOCUMENTATION.txt` — broader algorithm and data-structure guide.
