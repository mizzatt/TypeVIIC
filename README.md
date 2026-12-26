# Type VIIC · U-boat Explorer

Orbit an early wartime Type VIIC, watch it cross the waterline and examine the hull underwater. Phase 2 uses a 67.10 m exterior informed by U-570 plans and photographs. It includes a provisional pressure envelope and compartment layout for future development. The current viewer supports exterior exploration in Surface and Submerged modes. Interior access, additional operating depths, audio and optional scenarios are future work. See the [historical record](HISTORICAL_REFERENCES.md) for the evidence and open questions.

![Side and plan views with provisional pressure envelope and compartment zones](docs/dimensions.svg)

## Run locally

1. Install [Node.js](https://nodejs.org/) 24 LTS, which includes npm. Use a desktop browser with WebGL 2 and hardware acceleration enabled.
2. Download and extract the repository, or clone it with Git. In a terminal, open the folder containing this README and package.json.
3. Run the following commands in order.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>. Leave the terminal open while using the viewer. Press Ctrl+C there to stop it. The initial dependency install needs internet access. Rendering uses local code and generated assets. No account, key, paid service or application backend is required.

## Explore

| Action | Control |
| --- | --- |
| Orbit | Drag with the left mouse button |
| Zoom | Scroll the wheel |
| Restore the initial view | Curved arrow button or R |
| Dive or return | Submerged or Surface at the bottom |
| Graphics quality | Sliders button, then Low, Medium or High |
| Show controls | Question mark button |
| Toggle fullscreen | Corner brackets or F |

The depth readout shows displacement below the calm surface reference. A change of mode takes nine seconds of simulation time. Both mode buttons lock until it finishes. The camera follows the boat and can orbit underneath it once submerged. Try Low on slower hardware.

## Build and test

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Tests use Node's built-in runner on Node 24. They cover the simulation, camera clearance, assembled model dimensions, the planning zones and sampled clearance between the pressure envelope and outer mesh. The build checks TypeScript again and writes a static site to `dist/`. Serve the entire directory over HTTP. For local production testing open the preview URL, usually <http://localhost:4173>. Opening index.html directly from disk can block ES modules.

For a single offline file, run `npm run portable` and open `dist/TypeVIIC.html` in the browser. This version includes the compiled script, styles and licence notices inline.

### Browser checklist

- Open developer tools. Check the console for errors and the Network tab for unexpected third-party requests.
- Confirm the whole boat fits at startup. Watch the waves and boat motion. Orbit toward both ends, scroll in and out, then reset.
- Select Submerged. Check the intermediate state, disabled buttons, waterline crossing, increasing depth and underwater lighting. Inspect the underside. Surface and repeat twice.
- Check the tapered saddle tanks, bridge, bow planes, stern gear and keel from both sides.
- Inspect both sides of the tower. The separate rungs should reach the narrow landing under the top rail. Look down from above to see the shared bridge and rear platform and the closed hatch between the periscopes.
- Try each quality preset. Watch the shadow edges, water detail and canvas resolution. Pixel density is capped by the screen, so Medium and High can have the same backing size.
- Resize the window, enter and exit fullscreen and check the help panel. Confirm buttons remain reachable.

## Project notes

- [Project specification](PROJECT_SPEC.md) and [roadmap](ROADMAP.md)
- [Architecture and coordinates](ARCHITECTURE.md)
- [Historical references and approximations](HISTORICAL_REFERENCES.md)
- [Bridge access review and remaining uncertainties](docs/bridge-access.md)
- [Instructions for future Codex work](AGENTS.md)

MIT licensed. See [LICENSE](LICENSE).
