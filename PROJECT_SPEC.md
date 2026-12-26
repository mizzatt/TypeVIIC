# Type VIIC Virtual Submarine

## Experience

Build an immersive historical simulation of an early wartime standard German Type VIIC. A visitor will be able to explore freely inside and outside the moving boat, choose an operating depth and optionally start or stop cinematic scenarios. Historical exploration and atmosphere are the focus. No combat objectives, damage penalties or compulsory events belong in this experience. Engineering-accurate operating procedures are outside scope.

The owner expects Codex tasks to handle development, testing and maintenance. Keep instructions approachable for someone who does not develop software.

## Implemented through Phase 2

- One procedural exterior in an animated ocean, with sunlight, sky, fog, wave motion, underwater colour and lighting. Maintain a full-viewport scene and compact controls for modes, state, depth, help, reset, fullscreen and three quality levels.
- A damped external camera with bounded zoom, resize handling and a shared vessel model. Surface and Submerged are the two selectable destinations. Submerging and Surfacing are temporary states with conflicting requests locked out.
- The owner-approved baseline is 67.10 m overall, 6.20 m beam and 4.74 m calm-water draught. The pressure envelope is 50.50 m long with 4.70 m maximum diameter. Keep one world unit per metre and the existing axes.
- Use the 1941 U-570 evidence as a comparison for the early configuration. The exterior remains an approximation. The six longitudinal zones and tapered pressure envelope are planning data only. See [historical evidence](HISTORICAL_REFERENCES.md) for derivation and open questions.

The [bridge access study](docs/bridge-access.md) preserves separate side rungs, a shared open bridge and rear platform, and a closed hatch above the enclosed tower. Phase 4 will add climbing and validate the interior connection. Preserve historical restrictions on movement and avoid adding unsupported gates, floor openings or modern safety fittings.

## Confirmed future requirements

### Operating modes and water interaction · Phase 3

Offer four selectable operating modes, Surface running, Periscope depth, Submerged running and Deep running. Model a selected depth separately from transition progress. The existing 105 m demonstration setting does not prescribe these future depths.

Show convincing dives and ascents with cinematic pitch, forward travel, wake, splash, foam, turbulence and progressive environmental changes. Keep controls available and prevent conflicting transitions. Preserve smooth browser operation.

### Free exploration · Phases 4 and 5

Build connected, walkable compartments with first-person movement, collision detection and a switch between interior and exterior cameras. Maintain a coherent location relative to the moving submarine. Provide interactive hatches, ladders, lighting and equipment. Refine room layouts and fittings against documented evidence.

### Audio and atmosphere · Phase 6

Add surface ambience, diesel and electric machinery sounds, animated machinery, spatial interior audio and hull creaking that becomes more pronounced with depth. Keep normal audio independent of scenarios.

### Optional cinematic scenarios · Phase 7

Provide a user-controlled depth charge attack scenario for atmosphere. The visitor can start and stop it independently of normal exploration. Include muffled explosions, vibration, intensified hull creaking and optional visual disturbances. Stopping must remove the scenario effects and restore normal exploration at the user's current location without a restart. Preserve normal camera, depth and navigation behaviour. Never impose damage penalties, compulsory events or combat goals.

### Review and release · Phase 8

Review historical evidence, polish visuals, optimise resource use and test deployment on modern desktop browsers. Keep all experience features usable without an account, API key, paid service or application backend.

## Engineering and acceptance

Use Three.js WebGL, strict TypeScript, Vite, HTML, CSS, npm and GitHub. Keep dependencies minimal. Extend the module boundaries in [ARCHITECTURE.md](ARCHITECTURE.md), including the single shared model and central configuration. Avoid unnecessary geometry and rendering passes. Dispose resources on replacement and teardown.

A clean checkout must install, type-check, test and build. Follow the README browser checklist when available. Report actual results, limitations and untested areas. Maintain evidence, regression tests and [milestones](ROADMAP.md) with each change. Implement only the phase requested.
