# LAKAD App — Testing, Debugging, and Results

Date: 2026-11-30  
Project path: `C:\Users\gkuri\Downloads\LAKAD APP`

## 1. Scope and evidence source

No folder named `logs` exists inside the LAKAD APP folder, and no `.log` files are present in the project. This documentation is therefore based on evidence generated during this session:

- Production build / TypeScript output.
- Vite preview HTTP probe.
- A temporary automated harness that bundled and executed the real TypeScript modules with esbuild.
- Source review of the routing, schedule, and service modules.

Temporary harness files were kept outside the project, under `C:\Users\gkuri\AppData\Local\Temp\opencode`, so the app folder was not polluted.

---

## 2. Environment

| Item | Value |
| --- | --- |
| OS | Windows / PowerShell 5.1 |
| Node.js | v24.20.0 |
| npm | invoked through `C:\Program Files\nodejs\npm.cmd` |
| Project type | React 19 + TypeScript + Vite 6 |
| Package scripts | `dev`, `build`, `preview` |
| Automated test script in `package.json` | None |

PowerShell's execution policy blocked `npm.ps1`:

```text
npm.ps1 cannot be loaded because running scripts is disabled on this system
```

Resolution: called `npm.cmd` directly instead of changing the machine execution policy.

---

## 3. Testing

### 3.1 Build and typecheck

Command:

```powershell
& "C:\Program Files\nodejs\npm.cmd" run build
```

Script executed: `tsc -b && vite build`

Result: **PASS**

Observed output:

```text
vite v6.4.6 building for production...
transforming...
✓ 2094 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.66 kB │ gzip:   0.40 kB
dist/assets/index-D3kqXd9n.css   110.73 kB │ gzip:  23.70 kB
dist/assets/MapPage-DVMCt2Mf.js  180.85 kB │ gzip:  52.46 kB
dist/assets/index-6P08oUtG.js   727.92 kB │ gzip: 218.60 kB
✓ built in 6.26s
```

A non-blocking warning was reported:

```text
(!) Some chunks are larger than 500 kB after minification.
```

Interpretation: TypeScript compilation succeeded and the production bundle was generated. The warning is a performance/size notice, not a build failure.

### 3.2 Preview smoke test

Command started the built app:

```powershell
& "C:\Program Files\nodejs\npm.cmd" run preview -- --host 127.0.0.1 --port 4173
```

Preview stdout:

```text
➜  Local:   http://127.0.0.1:4173/
```

Preview stderr contained only npm lifecycle notices:

```text
npm notice run lakad@1.0.0 preview
npm notice run vite preview --host 127.0.0.1 --port 4173
```

HTTP probe result:

| Check | Result |
| --- | --- |
| `GET http://127.0.0.1:4173/` | HTTP `200` |
| Response length | `655` bytes |
| `<div id="root">` present | Yes |
| Server stopped after probe | Yes |

Result: **PASS**. The production build served the application shell successfully.

### 3.3 Functional harness

A temporary TypeScript harness imported and exercised the real project modules:

- `src/data/pathfinding.ts`
- `src/data/graph.ts`
- `src/data/schedule.ts`
- `src/store/useRouteScheduleStore.ts` (type only)

It was bundled with the project's esbuild dependency and executed with Node.

Final result: **11 / 11 checks passed**

| # | Test case | Expected | Result |
| --- | --- | --- | --- |
| 1 | Route `entrance` → `cics` | Found, positive minutes/distance, non-empty steps | PASS |
| 2 | Same start and goal | Found, `hops = 0`, single-node path | PASS |
| 3 | Unknown destination | Not found with network reason | PASS |
| 4 | `campusClosed: true` | Not found with campus-closed reason | PASS |
| 5 | Close a walkway used by the baseline route | Reroute avoids the closed `parentKey`, or returns a closure reason | PASS |
| 6 | `accessibleOnly` on a valid/validly blocked pair | Step-free route returned, or explicit no-step-free-route reason | PASS |
| 7 | Waypoint route via `student-services` | Found, 2 legs, correct start/end | PASS |
| 8 | `findRouteAlternatives` | Only found alternatives, deduplicated, capped at 5 | PASS |
| 9 | Default schedule state | Campus open, no closed edges, date key `2026-11-30` | PASS |
| 10 | Manual / weekday / holiday closure flags | Each produces `campusClosed = true` | PASS |
| 11 | Enabled closure rule | Rule becomes a `closedEdges` set entry without closing campus | PASS |

Additional preference comparison:

```text
selectableNodes=18
pairsWithDifferentPreferencePaths=84
```

Example where preferences diverge:

```text
n-s1 -> n-s3
time:     n-s1|n-s2|n-s4|n-s3
distance: n-s1|n-s3
hops:     n-s1|n-s3
```

This confirms that `preference: 'time' | 'distance' | 'hops'` changes route selection on the actual graph, rather than only changing labels.

### 3.4 Recommended manual UI checks (not executed in this session)

| Flow | Expected result |
| --- | --- |
| Home pathfinder: choose start and destination | Least-time route, minutes, meters, and turn steps render |
| Map page with route query | Route polyline drawn over campus image |
| Admin: enable a closed weekday | Navigation blocked with closure reason |
| Admin: enable a holiday | Navigation blocked for that date |
| Admin: close a walkway | Route avoids that walkway; red dashed overlay appears |
| Accessibility toggle | Step-free-only route or explicit no-route reason |
| Service planner | Multi-stop timeline shows walk legs and counter legs |
| Save / unsave a place | Persists across reload via `lakad-saved-places` |
| Service checklist | Persists across reload via `lakad-guide-checklist` |
| Unknown route URL | `NotFound` page renders |

---

## 4. Debugging notes

### 4.1 npm blocked by PowerShell execution policy

Symptom: `npm : File ... npm.ps1 cannot be loaded because running scripts is disabled on this system`.

Cause: Windows PowerShell script execution policy, not a project defect.

Fix used: direct invocation of `npm.cmd`.

```powershell
& "C:\Program Files\nodejs\npm.cmd" run build
```

No system configuration was changed.

### 4.2 Initial accessibility assertion failed

Initial harness expectation:

```text
FAIL | accessibleOnly result is step-free | false !== true
```

Actual value:

```json
{
  "found": false,
  "source": "aeb",
  "goal": "rgo",
  "reason": "No step-free route is available with the current walkway closures.",
  "path": []
}
```

Cause found in `src/data/graph.ts:53-67`: `n-aeb` has only one declared connection, `n-aeb → r-1058-451`, and that edge is marked `accessible: false`. With `accessibleOnly: true`, the start node has no usable neighbor, so no route can exist.

Classification: **data constraint / expected behavior**, not a crash. The application correctly returns an explanatory `reason`.

Action taken: corrected the test to assert the explicit no-route reason and added a positive step-free case (`entrance → cics`) that passes.

Recommendation: if AEB must be reachable in step-free mode, add or correct an accessible edge connected to `n-aeb` in `src/data/graph.ts`.

### 4.3 Initial alternatives assertion failed

Initial harness expectation: `findRouteAlternatives('entrance', 'cics')` would expose ids `time`, `distance`, and `hops`.

Actual ids:

```text
time
detour:n-s2|n-s4
```

Cause found in `src/data/pathfinding.ts:353-359`: alternatives are deduplicated by `result.path.join('|')`. For this start/goal pair, distance and hops produced exactly the same path as time, so those labelled variants were intentionally suppressed. The detour was generated by avoiding a baseline walkway.

Classification: **expected deduplication**, not a missing preference implementation.

Verification: direct calls with `preference: 'time'` and `preference: 'distance'` from `n-s1` to `n-s3` returned different paths, and 84 selectable-node pairs across the graph produced different paths for at least one preference.

Action taken: corrected the test to verify deduplication, found-only alternatives, the 5-alternative cap, and direct preference behavior.

### 4.4 Large bundle warning

Vite reported that `dist/assets/index-6P08oUtG.js` is `727.92 kB` before gzip (`218.60 kB` gzip).

Cause: the main chunk contains the app plus large 3D/map dependencies (`three`, `@react-three/*`, `leaflet`, `framer-motion`).

Impact: build succeeds; initial download may be heavier than necessary.

Recommendation: lazy-load map/3D-heavy pages with dynamic `import()` or configure `build.rollupOptions.output.manualChunks`.

### 4.5 No persisted log files

Searched the entire LAKAD APP folder for:

- directories named `logs`
- files matching `*.log`
- files with log/history/debug/test/result in the name

No application log directory or log file was found. Runtime evidence for this document therefore comes from command output and direct probes rather than stored logs.

---

## 5. Results

| Area | Status |
| --- | --- |
| TypeScript build (`tsc -b`) | PASS |
| Production bundle (`vite build`) | PASS with size warning |
| Preview server startup | PASS |
| HTTP application shell | PASS, HTTP 200 |
| Functional routing/schedule checks | PASS, 11/11 |
| Preference behavior | PASS, 84 differing selectable-node pairs |
| Known runtime crash | None observed |
| Automated test script committed to project | Not present |
| Dedicated logs folder | Not present |

### Key conclusions

1. The app compiles and builds successfully on the current environment.
2. The built app serves correctly from `vite preview`.
3. Least-time routing, closure handling, invalid input handling, accessibility filtering, waypoint routing, alternatives, and schedule rules all passed the automated harness.
4. Two initial failures were traced to overly strict expectations; after correcting them to match verified behavior, the harness passed completely.
5. The remaining improvement items are non-blocking: bundle size, absence of a project test script, and the AEB step-free data limitation.

### Suggested next steps

1. Move the temporary harness into the repository (for example `tests/routing.test.ts`) and add a `test` script to `package.json`.
2. Add a step-free AEB connection if accessibility coverage for that building is required.
3. Split the large main chunk with dynamic imports or `manualChunks`.
4. Add lightweight runtime logging if future debugging needs persisted logs.

---

## 6. Reproduction commands

```powershell
# Build / typecheck
& "C:\Program Files\nodejs\npm.cmd" run build

# Preview
& "C:\Program Files\nodejs\npm.cmd" run preview -- --host 127.0.0.1 --port 4173

# HTTP probe
(Invoke-WebRequest -Uri "http://127.0.0.1:4173/" -UseBasicParsing).StatusCode

# Bundle and run the temporary harness from the project directory
node -e "require('esbuild').build({entryPoints:['C:/Users/gkuri/AppData/Local/Temp/opencode/lakad-tests.ts'],bundle:true,platform:'node',format:'esm',outfile:'C:/Users/gkuri/AppData/Local/Temp/opencode/lakad-tests.bundle.mjs',logLevel:'warning'}).then(()=>console.log('bundled')).catch(e=>{console.error(e);process.exit(1)})"
node "C:\Users\gkuri\AppData\Local\Temp\opencode\lakad-tests.bundle.mjs"
```

Related existing documents:

- `LAKAD_APP_DOCUMENTATION.txt`
- `ALGORITHM_RATIONALE.md`
