# Type VIIC Virtual Submarine

## Purpose

Create a browser-based, full-scale reconstruction for historical exploration. The long-term experience includes a walkable interior, detailed exterior, surface and submerged environments and equipment visitors can inspect and operate. Combat falls outside the focus. The owner expects Codex tasks to handle development, testing and maintenance.

## Phase 1 scope

- Present one shared procedural model of a representative early wartime Type VIIC. Use the supplied 67.2 m length, 6.2 m beam and 4.74 m surface draught. Reserve the 50.5 × 4.7 m pressure hull dimensions for future work. Track provenance and uncertainty in HISTORICAL_REFERENCES.md.
- Provide a recognisable bow and stern, saddle tanks, upper deck, conning tower, periscopes, static deck details and basic materials. Keep the major components independently replaceable.
- Render an animated ocean with horizon, sky, sunlight, ambient fill, fog and subtle vessel motion. Below water, change visibility, colour and light. Transitions are visual demonstrations. No operational dive procedures are simulated.
- Support Surface, Submerging, Submerged and Surfacing. Animate configurable transitions and reject conflicting requests. Keep the orbit controls usable throughout.
- Offer a smooth external orbit, bounded zoom, reset, fullscreen, status, mode controls, help and three graphics presets. Keep the scene dominant in the viewport. Handle resizing.
- Leave first-person navigation, cutaways, interior construction, equipment behaviour and audio for later phases.

## Engineering constraints

Use Three.js WebGL, strict TypeScript, Vite, HTML, CSS, npm and GitHub. Target modern desktop browsers. Serve static assets without accounts, remote runtime dependencies, API keys or backend services. Minimise dependencies, draw calls and unnecessary rendering passes. Release resources on teardown.

Use the module boundaries in ARCHITECTURE.md. Keep physical baselines central and document changes to assumptions. Preserve functioning systems when adding later features.

## Acceptance

A fresh checkout must install, type-check, test and build. Perform the README browser checklist where possible. Report observed results, limitations and untested areas. Update the roadmap and evidence record with each milestone. Phase 1 ends at a working exterior viewer with repeatable transitions. Later releases should improve documented accuracy and access to the interior incrementally.
