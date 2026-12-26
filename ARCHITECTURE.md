# Architecture

## Frames and units

One Three.js unit is one metre. The coordinate system is right-handed. The model origin lies halfway between the design endpoints at the calm surface. Looking forward, +X is bow, −X stern, +Y up, −Y down, +Z starboard and −Z port. Surface world Y is zero. The centreline is Z = 0. Local X stations run from −33.6 m to +33.6 m. The deepest hull station is Y = −4.74 m.

Positive simulation depth moves the model toward negative world Y. Heave, roll about X and pitch about Z are visual offsets. The orbit follows the reference depth without inheriting roll or pitch. Keep future compartments in the local frame so they follow the same parent.

## Runtime map

| Path under src/ | Responsibility |
| --- | --- |
| main.ts, app/Application.ts | Startup, frame timing, quality, resize, error handling and teardown |
| app/World.ts | Scene ownership, one submarine root, motion and environment updates |
| config/dimensions.ts | Physical baseline, hull stations, interpolation and fitting layout |
| config/settings.ts | Environmental parameters, dive duration and depth, camera defaults and rendering presets |
| rendering/Renderer.ts | WebGL 2 canvas, antialiasing, pixel density cap, shadows and draw call |
| submarine/model.ts | Assemble one exterior from hull, stern, tower, scopes and deck builders |
| submarine/parts.ts | Primitive construction, static batching by finish and procedural material variation |
| environment/Environment.ts | Directional and hemisphere lighting, shadow map, fog, shared uniforms |
| environment/ocean.ts, sky.ts, noise.ts | Nonuniform water grid, displacement, atmospheric shading and local tileable noise |
| simulation/DiveController.ts | Authoritative state, progress, request validation and depth |
| camera/OrbitCamera.ts, framing.ts | CameraRig contract, damped orbit input, perspective correction and eye clearance |
| ui/Interface.ts, ui/style.css | DOM bindings, status, settings, help, shortcuts and fullscreen |

The root HTML owns the canvas and controls. Desktop WebGL 2 and native popovers are expected. Vite bundles the modules and styles. The only runtime package is Three.js.

## Frame and state flow

The UI requests a destination. Surface accepts only Submerged and goes through Submerging. Submerged accepts only Surface and goes through Surfacing. While busy, requests return false and the buttons are disabled. Depth is derived from elapsed time with a smooth polynomial and its reverse. The controller clamps at completion. Time steps are capped at half a second so returning to a suspended tab cannot skip an entire dive. Very slow rendering can extend wall-clock duration.

Each frame advances the controller, positions the camera, updates the vessel and environment, synchronises the status and renders. Eye height controls the air-to-water blend. Vessel depth controls lighting and the fading swell motion. The visible camera follows a separate orbit input pose. A conservative box keeps the eye outside the hull at close range. A future camera can implement CameraRig without changing simulation state.

## Rendering and lifecycle

The outer casing connects longitudinal stations by indexed strips. Small fittings use local mesh coordinates. Builders batch geometry by material once at startup. Moving equipment will need its own unmerged group. The pressure hull is a reserved dimension set. No internal surfaces are drawn.

Water and sky use custom display-colour shaders. A generated texture supplies waves and clouds. The surface suggests reflection and contact foam analytically. There is no offscreen reflection or refraction pass. Quality changes replace the grid, change the wave layers and reset the directional shadow map. Pixel density is capped at 0.75, 1 and 1.6 respectively. Shadows are off, 1024² or 2048². Settings last for the current page session.

Teardown cancels animation, removes listeners and disposes controls, meshes, materials, the shared texture, shadows and renderer. Vite invokes teardown on hot replacement.

## Extension points

The following modules contain TypeScript contracts only. They have no runtime cost in Phase 1.

- interior/Compartment.ts defines a local group, walkable bounds and equipment.
- player/Movement.ts delegates displacement to player/Collision.ts. This is separate from external camera clearance.
- interaction/InteractionManager.ts defines equipment registration, ray focus and activation.
- audio/Ambience.ts reserves gesture-enabled audio driven by state and depth.

Start future additions with one documented compartment, a separate first-person rig and explicit ownership of resources. Leave the external orbit available for comparison.
