# Architecture

Original German engineering records govern the design in all phases. Check actual construction against dated U 570 evidence. Apply the [permanent evidence order](HISTORICAL_REFERENCES.md#permanent-evidence-order) and [revisit earlier decisions](docs/evidence-review.md) as stronger sources emerge.

## Frames and units

One Three.js unit is one metre. The coordinate system is right-handed. The model origin lies halfway between the design endpoints at the calm surface. Looking forward, +X is bow, −X stern, +Y up, −Y down, +Z starboard and −Z port. Surface world Y is zero. The centreline is Z = 0. Local X stations run from −33.55 m to +33.55 m. The deepest hull station is Y = −4.74 m.

Positive simulation depth moves the model toward negative world Y. Heave, roll about X and pitch about Z are visual offsets. The orbit follows travel and reference depth. Its focus follows the pitch of the offset station while the horizon remains level. Keep future compartments in the local frame so they follow the same parent.

## Runtime map

| Path under src/ | Responsibility |
| --- | --- |
| main.ts, app/Application.ts | Startup, frame timing, quality, resize, error handling and teardown |
| app/World.ts | Scene ownership, one submarine root, motion and environment updates |
| config/dimensions.ts | Physical baseline, hull stations, interpolation and fitting layout |
| config/settings.ts | Environmental parameters, speed, timing and depth targets, camera defaults and rendering presets |
| rendering/Renderer.ts | WebGL 2 canvas, antialiasing, pixel density cap, shadows and draw call |
| submarine/model.ts | Assemble one exterior from hull, saddles, casing, stern, tower, scopes and deck builders |
| submarine/bridgeInstruments.ts | Stationary stands, covers, repeater and binocular pedestal |
| submarine/periscopes.ts | Independent upper tubes, window meshes and absolute lift setters |
| environment/swell.ts | Open-water wave coefficients for shader displacement and analytic sampling |
| submarine/access.ts | Exterior steps, handholds, rail, shared upper floor with aperture and separate hatch cover builder |
| submarine/loft.ts | Join matching section rows into indexed strips |
| interior/layout.ts | Pressure sections, divisions, flat heights, coamings and room labels |
| submarine/parts.ts, materials.ts | Geometry batching, finish palette, object-space colour, relief and roughness |
| submarine/guns.ts, rigging.ts | Two inert displays and three aerial runs with individual insulators |
| submarine/propellers.ts | Shared shaft datums and an independently merged rotor per side |
| environment/ScrewWash.ts | A single fixed-size point cloud attached to the boat |
| environment/Environment.ts | Directional and hemisphere lighting, shadow map, fog, shared uniforms |
| environment/ocean.ts, sky.ts, noise.ts | Nonuniform water grid, displacement, atmospheric shading and local tileable noise |
| environment/Waterline.ts | Hull contact samples and wake history shared by water and spray |
| environment/Spray.ts | Pooled spray and bubbles, repeating underwater particles |
| simulation/DiveController.ts | Mode, destination, progress, travel, attitude and displacement |
| camera/OrbitCamera.ts, framing.ts | CameraRig contract, damped orbit input, perspective correction and eye clearance |
| ui/Interface.ts, ui/style.css | DOM bindings, status, settings, help, shortcuts and fullscreen |

The root HTML owns the canvas and controls. Desktop WebGL 2 and native popovers are expected. Vite bundles the modules and styles. The only runtime package is Three.js.

## Frame and state flow

The controller retains the last settled mode and a requested destination. Their depth difference sets the transition state. Identical, invalid or conflicting requests return false. Each frame advances by up to 0.5 seconds. Invalid steps leave the simulation unchanged. The duration depends on the two targets. A smoothstep between square roots of offset depths eases the waterline crossing. Speed follows a separate smoothstep whose exact integral advances distance, including any time left over after arrival. Pitch uses a signed squared sine envelope. The controller suppresses wave motion progressively down to periscope depth.

The renderer rebases X every 2,048 m. Apply the same local shift to the model, camera, sky, ocean grid, lights and effects. Keep accumulated distance for passing waves and wake samples. Parent interior geometry to the vessel root so it inherits travel, heave, roll and pitch. Local hull coordinates and the pressure envelope are unchanged.

The camera computes a separate rendered pose from damped orbit input. The normal sight line lowers near periscope depth. At Submerged and Deep an elevation limit keeps distant orbits below water. Check clearance along the ray in the pitched frame. The eye's height blends air and water, while vessel depth changes illumination and fog. A future rig can implement CameraRig without changing the controller.

## Rendering and lifecycle

The bare body connects longitudinal stations by indexed strips. A separate perforated sheet follows its upper edge. Small fittings use local mesh coordinates. Builders batch static geometry by finish once at startup. Give each moving assembly its own local batch and transform. The interior shell samples the mathematical pressure envelope on its own layer.

Water and sky use custom display-colour shaders. The waterline builder packs width, contact, vertical disturbance and tower contact into 160 samples across the length. A second strip stores bow, stern, bridge and scope intensity for the last 192 metres. Distance advects the strip, while shader falloff broadens and fades the wake. Spray launches from the sampled line and follows short ballistic paths. Entrained bubbles rise. Suspended particles wrap in a fading volume. Buffer sizes are fixed and preset changes adjust active counts.

A generated texture supplies waves and clouds. Analytical sky reflections and a short transparency blend at the camera crossing keep the surface inexpensive. There is no offscreen reflection or refraction pass. Quality changes replace the grid, change the wave layers and reset the directional shadow map. Pixel density is capped at 0.75, 1 and 1.6 respectively. Shadows are off, 1024² or 2048². Settings last for the current page session.

Teardown cancels animation, removes listeners and disposes controls, meshes, materials, the noise and waterline textures, particle pools, shadows and renderer. Vite invokes teardown on hot replacement.

## Phase 3.10 · Underwater assembly

- The end regions and tank belt in `config/dimensions.ts` interpolate original stations using harmonic tangents. The deck and casing use the smaller deckStations set. Extra sections follow the existing upper edges linearly so the drainage webs and individual planks need no extra cuts. Section columns and model axes are unchanged. The counter gains a short local return. Both half sections terminate at exactly Z zero.
- `submarine/saddles.ts` samples an open pair of cubic arcs per frame. Each weld margin is seated just inside the core profile. The outer tangent follows the plan offset. Plate samples interpolate on the actual strip diagonal. `environment/Waterline.ts` reuses the same section functions and ignores the small cover lips. Contact is sampled at the local mean plane, so waves and roll still give approximate intersections.
- `submarine/shutters.ts` provides panel parameters and anti-aliased material relief for the hull. Cheeks use XY and the underside uses XZ with a height gate. The two triangular halves of the counter share a single visible closure. No decals, collision bodies or interactive states. The lower shell and appendages use the steel finish without the generic repeating transverse weld pattern.
- `submarine/loft.ts` wraps indexed rings with separate end caps. `submarine/stern.ts` builds fixed gear only. `submarine/surfaces.ts` creates six local meshes in forward, aft and rudder pairs. Each plane turns about Z through its stock. Each rudder turns about Y at its own X and Z. The six meshes are direct children of the same shared submarine, with separate propeller and scope updates and the existing traversal for disposal.
- `DiveController.planeCue` exposes the signed squared sine already used for pitch, excluding heave and swell. `World.update` passes it to `surfaces.pose(trim, turn = 0)`. The visual limits are −8° forward, +7° aft and 10° rudder per positive unit cue. Setting an absolute pose avoids drift across origin changes or redraws. No input from course changes currently exists. The viewer illustrates a separate test pose.
- [Matched inspection](docs/underwater.md) is outside the runtime. The [capture script](scripts/review310.py) uses two local Vite servers, optional Python Playwright tooling and a read-only export of the baseline. It does not modify the visitor camera or add production dependencies.

## Phase 3.9 · Independent optical tubes

[Historical reconstruction and tests](docs/periscopes.md). The keyed instrument records in dimensions.ts carry the station, axis, upper and lower cap, bearing and glass offsets. Each tube is built in cap-local space and batched by finish independently. World applies the absolute lift once per update, sharing the root pose with both rotors. The windowMesh centre is the future exterior reference. Keep the internal observer independent of this motion, particularly at the aft fixed eyepiece.

Use DiveController.depthFor for live destinations. The static Periscope entry in settings is the initial aft value. A settled selection outside Periscope does not affect motion. Within it, preserve the old scope as the starting state. An exchange counts as busy even though both mode names are Periscope. Use two successive half-duration smoothsteps and the existing depth and speed integrals. The shallower viewing depth is a fixed threshold for heave suppression, camera blending and lighting so changing selection cannot jump the scene.

For the optical centre (x,h,0) on the vessel, set q = h cos(roll). The ZXY pose gives world Y = sim.y + x sin(pitch) + q cos(pitch). Sample swell at X = distance + x cos(pitch) − q sin(pitch) and Z = h sin(roll). Use unwrapped distance for phase. Gate the small wake by window clearance and immersion of the bridge, and project the centreline shaft crossing separately. The tower wake retains its own station. Both water and geometry tests use the selected tube. The independent viewer cameras are outside the runtime bundle.

## Phase 3.8 · Underway exterior

- The 56 original rows in `config/dimensions.ts` are now `designStations`. Only beyond the forward pressure cap, interpolate additional rows at startup. The existing `stations` and `section(x)` APIs still supply the hull, waterline samples and deck. The casing uses forward slope estimates for shading across triangle boundaries. Its anchor builder follows the actual starboard hole perimeter.
- `config/deckLayout.ts` owns the closure schedule, bitts, capstan seat and fairlead bearings. `submarine/moorings.ts` builds housed heads, low capstan, fairleads and cleats. Its `bed` helper conforms geometry to deck height. The deck builder retains its public moorings entry point. There is no above-deck windlass object. The new [closure list](docs/phase-38/covers.csv) drops the old windlass lid and uses neutral end-panel names.
- `planking.ts` narrows the after timber run between tread plates. Closed lids share the board pitch and centreline. Small pull recesses and the bottoms of slots on lids are opaque shading approximations. `rigging.ts` keeps the twin aft runs above the early basket with reduced sag.
- The separate builders still feed static material batches. A future change of fit will need to select geometry before batching or split out moving parts. No new mode, state controller, interior, or runtime asset was added. See [underway review](docs/underway.md) and [regression tests](tests/underway.test.mjs).

## Phase 3.7 hull, apertures and deck

- `submarine/hull.ts` joins the body to the lower sill of the casing. The central arc stays clear of the pressure envelope. `saddles.ts` uses the overall breadth beyond the bare body to define a separate shoulder on each side. Crown plates follow the local tank mesh. `environment/Waterline.ts` caches body and tank cross sections at 160 sample points, then intersects those polylines with the current mean surface. It keeps the existing wake history and contact texture format.
- `submarine/casing.ts` records openings by side and group, triangulates the plate around them and splits long triangles at station changes before applying the taper and sheer. The returns end against dark inner surfaces. Keep panel breaks in the webs when moving apertures. The anchor remains a separate static detail in the starboard recess.
- `submarine/planking.ts` clips timber lanes at the deck edge, shares one geometry for the boards and spacers, then adds perimeter steel and tread plates. `config/deckLayout.ts` stores main-deck closure IDs, centres and dimensions. `submarine/deck.ts` builds the closures and mooring gear. IDs refer to layout entries, since static batching discards individual object identity. Keep the walking surface continuous for collision across the narrow timber gaps. Moving covers will need a separate group and a verified opening underneath.
- `submarine/stern.ts` builds the appendages without reparenting either rotor. See [verification views](docs/hull-deck-audit.md) and [regression checks](tests/hull-deck.test.mjs). The [viewer](docs/phase-37/review.html) reads local image files and requires no runtime dependency. The production build excludes the study.

## Phase 3.6 fairwater and rails

`submarine/tower.ts` assembles the bridge. In `fairwater.ts`, a shared curved outline supplies the outer casing, the inset floor plan and the local normals for two separate profiles. The spray shelf tapers near the grips. The wind flange is part of the upper screen. In `access.ts`, only the upper faces of the floor receive timber. Plate edges and the underside use steel. The six seat boards follow the middle basket rail. Keep the existing hatch bore and landing when revising that outline.

`towerFittings.ts` builds the compass arches, inlet, intake mesh and navigation lights. `rigging.ts` connects the forward feeder. `deckRails.ts` builds the wire spans, supports and side-specific forward returns relative to the local deck height. These builders still feed static material batches. Phase 3.7 replaces the simulated main deck slots and casing recesses with geometry. Neither creates a crew access route.

Use [the audit cameras](docs/phase-36/cameras.json) and [component notes](docs/exterior-audit.md) alongside `tests/historical-exterior.test.mjs`. The tests sample rendered triangles, rail spans and fitting counts. First-person reach and collision remain future work.

## Phase 3.5 exterior

`createSubmarine()` still returns a single Three.js group. Its `propellers` collection exposes two independently transformable meshes and absolute updates. Each shaft uses the line from the hub centre to the same root used in `stern.ts`. Local +X is aligned to that line. The blades use mirrored sections around a turned hub. World restores the alignment each frame and applies signed local rotation of 0.68 radians per metre of `sim.distance`. The controller integrates its eased speed, so changing modes, redrawing the same instant and rebasing X require no additional rotor state.

World attaches 192 shader-driven flecks to the stern. They advect over a repeating 6 m interval of travel, fading at both ends, with camera distance and above the water. World disposes the point geometry and material separately from its mesh traversal. Existing water, wake, spray, controls and simulation modules are unchanged.

The standard physical materials use object-space surface variation, filtered seams, screen derivatives for small relief, and an approximation of the reflected sky and sea tinted by indirect light. Deck contact shading is a local estimate around major bases. Shadow maps still follow the preset. There is no extra scene pass. Recheck shader insertions and close views when upgrading Three.js.

See [Phase 3.5 checks](docs/phase-35.md) for the capture settings. Test component triangles in a common coordinate frame. Do not assume all child positions are in boat coordinates.

## Phase 2 geometry and validation

The ordered station columns in `config/dimensions.ts` are longitudinal X, half-beam including saddle tanks, half-deck width, deck height, lowest reference height, bare body radius and body axis Y. Interpolate with `section(x)` inside the endpoints. The underlying hull joins the casing to the rounded body with a tangent and a sampled arc. The keel occupies the gap below the central body. Separate saddle lobes use the extra half-beam outside that body. The intersecting surfaces are intended for exterior rendering. They are not a watertight solid for hydrostatic calculations.

Use `pressureSection(x)` in `interior/layout.ts` to obtain a local centre height and radius. The return value is undefined outside the body. Inside it, the reference circle satisfies (Y − centerY)² + Z² ≤ radius². The function reserves a radial modelling margin and approximates the caps. It gives neither collision clearance nor walkable space. The six intervals in `compartments` end at the reconstructed passage axes. Dished plates meet the hull at a different X. See [historical notes](HISTORICAL_REFERENCES.md) for their basis.

`tests/geometry.test.mjs` assembles the actual Three.js model under Node to check finite attributes and design extents. It also casts rays from 101 pressure sections in 32 directions against the bare body, deck and keel. Sampling guards against local regressions without asserting exhaustive containment or historical verification.

## Phase 4 exploration

The [interior study](docs/interior.md) records plan readings, evidence limits and traversal checks. Regenerate [the dimension drawing](docs/dimensions.svg) with `node scripts/dimensions.mjs` after station or division changes.

- `interior/structure.ts` samples the shell, flanged frames and deck flats. It cuts the crown, builds the hatch skirt and tower, and returns hinged batches for the five leaves and two lids. The existing exterior cover meshes pivot around the aft hinge. The upper internal face follows the same angle on the cabin layer.
- `interior/quarters.ts`, `control.ts` and `machinery.ts` build static room fittings. Place a major fitting and register its footprint together. `Compartment` reuses the exterior Parts batcher with a cabin material factory and bakes the contact shading from those footprints. `interior/model.ts` assembles a single group under the moving model, including local lamps. The nearest five sources share a fixed pool. No external assets or runtime downloads.
- `player/Input.ts` owns keyboard state, pointer lock and the drag fallback. `Movement.ts` owns the persistent local visitor, proximity prompts, commanded door swings and controlled ladder routes. `Collision.ts` resolves movement in steps of at most 35 mm, sliding along obstructions. Local X and Z plus a level determine footing. No triangle physics or vertical free flight. Lids open during a transfer and close after it. A blocked door sweep or occupied threshold disallows closing.
- `Application` advances the simulation, resolves input and sets the vessel pose. `World.access` applies swings and local lighting. `FirstPerson.follow` transforms the local eye and look once using that pose. The camera is outside the hierarchy. Then `World.updateScene` uses the actual eye height to update the environment. `World.update` retains the original combined entry point for orbit inspection tools.
- Layer 0 contains sea, sunlight, exterior and moving attachments. Layer 1 contains the cabin, fog-free finishes and its lights. During upper hatch transfer FirstPerson selects both layers. Renderer draws the exterior first, then the interior against the retained depth buffer, isolating the two lighting rigs. Both passes use the same pose and projection. The upper climb records the starting pitch. The lift fraction guides the view up or down through the opening and back to the landing pitch while retaining yaw and mouse input. All other views keep their single pass. Orbit remains independent of the saved walking state. The observation camera uses the glass offset and modelled head elevation of the selected, fully raised scope. Neither observation nor orbit translates the visitor.
- `Interface` mediates all requests to leave Surface with a visitor outside, even in orbit. Cancel preserves position. Confirmation returns the visitor to the control room before requesting the depth. The simulation remains the single owner of depth, extension, pitch and travel.

`tests/interior.test.mjs` covers both walking directions, round and rectangular openings, clearance, both rung banks, depth changes, observation positions, vertex containment and rendering layers. Future equipment may extend `interaction/InteractionManager.ts`. Audio remains reserved in `audio/Ambience.ts`.

## Phase 5 interior detail

[Evidence and visual checks](docs/interior-reconstruction.md) accompany the [reusable cameras](docs/phase-5/views.json).

- In `interior/model.ts` the six fitting batches run aft to forward in opening order. Each owns its services and local contact mask. Collect all footprints for the walking solver and the shared floor mask. Keep the shell, moving leaves and lamps separate. The enclosed tower shares the control batch.
- At the local eye, follow nonzero door angles in both directions and show the connected run of batches. Start showing the next room as soon as its leaf moves. A chain of open doors can expose all six rooms. Collision always uses the full list.
- `services.ts` follows pressure sections for cable beds and ducts. `fittings.ts` provides bent runs and local mounting faces with outward direction −Z before yaw. `cabins.ts` supplies the desks, stove and receiving benches. Keep controls static. Register major changes to occupied space with `block` in the owning builder.
- L in an interior view calls `toggleLight` with the vessel-local eye. Each of the six rooms and the enclosed tower has a separate emissive batch and dim state. The nearest five point lights use that state and a distance fade. Lighting stays on layer 1. There are no interior shadow maps.
- Body heights and eye levels live in `firstPerson`. The standing camera drops smoothly by up to 143 mm beyond the forward partition. Crouching still overrides that clearance. Door, ladder, scope and depth state stay in their existing owners.

## Phase 5.1 · Pressure sections, fittings and local shading

Regenerate the general schematic with `node scripts/dimensions.mjs` and the [overlay](docs/phase-51/overlay.html) with `node scripts/interior-overlay.mjs`. Keep the scan picks independent of model values. [Registration](docs/phase-51/registration.md) documents the differing origins. The overlay reads the section function and collision footprints, including room furniture. A footprint is a horizontal exclusion, not a surface trace.

- `cabinSections` constrains the inner envelope below the existing exterior. `flats` uses the same order as the six builders. The higher adjacent flat determines each coaming. The camera damps steps. Steel edges bound the motor wells. The wall offsets apply to dished returns only. The actual passage X remains the walking and visibility boundary.
- `instruments.ts` owns the control panels. `print.ts` generates the illustrative scales and chart when a canvas is available. The material factory releases maps with the owning material. `shading.ts` samples fixed triangles in local space once, then filters a shared 816 × 128 × 80 single-channel occupancy texture (about 8 MiB plus temporary workspace). The normal offset attenuates local fill near solid surfaces. Hinges and moving leaves contribute no permanent shadow. World disposal releases the field via the existing group mask hook.
- Light placement uses the visible guards and hoods. Five pooled point lights vary by work area and distance. Lighting and texture code remain on the interior layer. The portable build contains no remote assets. Only the separate overlay can fetch historical images after explicit selection.

## Phase 5.1A · Forward accommodation

The forward batch now owns its services. `forward.ts` builds the recessed sole, static reserves and closures, `foreBerths.ts` the lining, soft goods and overhead structure, and `stores.ts` the supply bays and personal effects. The shared lighting pool still follows the eye. `foreRoom` supplies the common dimensions. Use `floor` for the structural margin, `walkingFloor` for the two steps and boards. The earlier camera drop description is superseded here by automatic stooping relative to the boards. Leave the deck and tower levels independent.

Run `node scripts/forward-overlay.mjs` to refresh the [forward diagram](docs/phase-51a/overlay.html). Keep the old camera coordinates in [views.json](docs/phase-51a/views.json) for direct comparison. Actual walking views must follow the current footing.

## Phase 5.1B · Room 5

The existing forward quarters batch delegates to `interior/accommodation.ts`. It owns the berths, sanitary bay and provision store. `joinery.ts` uses one section for the sloping liner and screen edges. `signals.ts` builds the two nonfunctional workstations. These replace the provisional desk and receiver builders. Both forward batches supply their own services. The torpedo room exports its existing fabric and provision builders unchanged. No runtime resources were added.

Use `accommodation` for the staggered boundaries. The trigger for aligning to the offset control hatch now accounts for the captain’s post on the way aft. The shared character dimensions and light pool are unchanged. Regenerate the [overlay](docs/phase-51b/overlay.html) with `node scripts/accommodation-overlay.mjs`. Keep the recorded [eyes and targets](docs/phase-51b/views.json) separate from moving camera checks.

## Phase 5.1C · Forward fitting checks

The room builders still emit static geometry through Compartment. In room 5, privacy.ts samples folds from the suspension rings to the hem, traces the edges and blocks only the gathered panels. The WC has a separate footprint for the control and pump lever. All these fittings are static. The local fixture builder uses the slope and board face from joinery to place each base, seal, glass and point source along a common normal. The mattress helper samples the faces and rounds the edges before adding piping. Neither requires runtime updates.

Forward task lights keep their existing room lens batches. As a forward lamp approaches the distance of the sixth closest bulb, its contribution fades over the final 0.23 m of distance difference. This preserves the five-light budget. The contact field and material batching remain shared.

[Forward quality tests](tests/forward-quality.test.mjs) inspect parts before merging. Use targeted pairs. A sheet hanging over a bed can enclose the bed in its bounding box without crossing it. Repeat the [standing and crouched checks](docs/phase-51c/audit.md) after changing any screen, shoulder clearance or door approach.

### Forward accommodation and bow clearances

The [forward cleanup](docs/phase-51c/cleanup/audit.md) keeps the static switch enclosure and collision footprint in accommodation.ts. services.ts registers the room 5 tread to the offset hatch and omits conflicting posts on that side. foreBerths.ts samples the quilt across the bunk, around the inboard edge and down to the hem. stores.ts packs two staggered layers under battens in open produce crates. These changes retain the existing batches and visitor controls.

## Phase 5.1D · Control room

control.ts retains the two optical axes and tower geometry and integrates the overhead runs and end fittings. central.ts builds the port machines and navigation desk. instruments.ts builds the two controllers and valve banks. All three share the room batch and collision list. See the [control audit](docs/phase-51d/audit.md).

FirstPerson.follow applies an angular correction about local Z between user look and the hull quaternion. The cue is signed and tapers to zero at each endpoint. It derives from the current simulation sample, without accumulated drift or changes to collision, eye height, scope alignment or hull transforms.

### Room III

The room batch calls pettyMess.ts for both berth banks and cabins.ts for the galley and sanitary frontage. The pettyMess dimensions use the existing flat and shell. Bedding, books, packing and joinery share the forward builders. The room uses the existing three guarded light sources and collision system. See the [registration](docs/phase-51e/audit.md).

### Enclosed tower

The control batch calls enclosedTower.ts for the static attack station and other equipment. The pressure shell stays in structure.ts. The two ladder offsets in passage also guide Movement around the starboard rails during the end segments of a transfer. Both lids still follow the shared lift fraction. The [registration](docs/phase-51f/audit.md) distinguishes pressure dimensions from walking bounds.

### Diesel room and travel

The engine card entries in settings convert knots to metres per second once. The HUD converts the live interpolated value back to knots. Distance integration still drives the water and propellers. World.updateScene passes the same simulation state and elapsed seconds to the engine room. Four instanced meshes share the room's visibility and local transform. They are attached after the static occlusion bake. The cam only advances in settled Surface mode. See [inspection](docs/phase-51g/audit.md).

Input passes either Shift key as a held modifier. Movement applies the faster pace before collision subdivision, retaining normalised diagonals and the crouch, ladder and optics rules.

### Aft flat

The motor room builder in `machinery.ts` owns the two drive sets and compressor stations. `sternFlat.ts` adds their fittings, the independently modelled closed face, the steering assembly and secured stores to the same static batch. The after housing datum lives in `config/dimensions.ts`. The forward tube displays remain separate. See [registration and inspection](docs/phase-51h/audit.md).
