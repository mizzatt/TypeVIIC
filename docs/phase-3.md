# Phase 3 · Motion and water review

## Running the boat

Pick a destination at the bottom of the viewer. The boat travels continuously towards the bow. A dive lowers the bow, a climb raises it and the boat levels as it reaches the target. Phase 3 uses the same vessel throughout. Its hull, appendages, tower, scope geometry, working scale and pressure envelope are unchanged.

| Mode | Displacement below the calm datum | Forward speed at level trim |
| --- | ---: | ---: |
| Surface | 0 m | 17.8 kn (9.16 m/s) |
| Periscope | 8.4 m | 6 kn (3.09 m/s) |
| Submerged | 35 m | 8 kn (4.12 m/s) |
| Deep | 105 m | 4.5 kn (2.32 m/s) |

The taller scope's shaft ends 9.35 m above the datum. Subtracting 0.95 m gives the periscope target. The caps extend 0.04 m above the two shaft ends. Measurements on the assembled model put the taller head 0.99 m above calm water and the shorter one 1.01 m below. The bridge rim datum is 3.75 m below calm water. The three swell terms sum to at most 0.233 m in absolute height, leaving a margin even at the crest. The scopes remain at fixed extension. Zoom in and raise the orbit to inspect the taller head from the air.

[Settings](../src/config/settings.ts) control these choices. Keep the targets in increasing order and check the exposure margins again after changing the model or sea state. A Surface to Periscope transition takes about 7.6 simulated seconds, Surface to Submerged 14.0 and Surface to Deep 23.8. The reverse routes take the same time. A 0.5 second step cap can slow playback in a background tab or on a slow GPU.

The [posted speeds](phase-51g/audit.md) replace the initial estimates. Mode selection, pitch envelope (up to about 14°), timing, illumination and wake are cinematic choices. Pitch and sink rate are animated independently. The app has no ballast, engine or hydrodynamic solver. See the [historical register](../HISTORICAL_REFERENCES.md#phase-3-movement-and-water) for sources and uncertainty.

## Matched views

Open an image for full size. The left column is the merged Phase 2 build at `14aa001`. The right column shows Phase 3. Each row uses the same mean depth, instantaneous surface motion where applicable, camera and sun direction. The sky, sea and lighting respond to the new motion and depth settings. Water patterns move with travel, so individual wave crests and random drops differ.

| Phase 2 | Phase 3 |
| --- | --- |
| ![Original quarter view](phase-3/before-quarter.jpg) | ![Under way with a continuous wake](phase-3/after-quarter.jpg) |
| ![Original stem](phase-3/before-bow.jpg) | ![Raised wave and spray at the stem](phase-3/after-bow.jpg) |
| ![Original stern](phase-3/before-wake.jpg) | ![Stern wash spreading astern](phase-3/after-wake.jpg) |
| ![Original scope at a fixed test depth](phase-3/before-scope.jpg) | ![Scope head and small surface wake](phase-3/after-scope.jpg) |
| ![Original shallow view](phase-3/before-shallow.jpg) | ![Shallow view beneath the illuminated surface](phase-3/after-shallow.jpg) |
| ![Original 105 m view](phase-3/before-deep.jpg) | ![Reduced light and visibility at 105 m](phase-3/after-deep.jpg) |

These are fixed inspection views in Chromium using the application renderer without the user interface. Each uses Medium, 960 × 540 pixels, vertical field of view 29°, time 4 s and sun direction (−0.89, 0.39, −0.14) before normalisation. Positions are in metres relative to the travelling X origin and calm sea level. The 8.4 m Phase 2 images use a fixed depth supplied to the renderer for comparison. That version had no Periscope control.

| View | Depth | Eye (X, Y, Z) | Aim (X, Y, Z) |
| --- | ---: | --- | --- |
| Quarter | 0 | 45, 15, 55 | 6, 0, 0 |
| Bow | 0 | 38, 4, 11 | 28, 0, 0 |
| Wake | 0 | −58, 21, 17 | −23, 0, 0 |
| Scope | 8.4 | 6, 1.55, 7 | 1.5, 0, 0 |
| Shallow | 8.4 | 12, −5, 43 | 2, −6.8, 0 |
| Deep | 105 | 30, −99, 68 | 4, −104, 0 |

## During the crossing

| Diving to Periscope | Returning from Submerged |
| --- | --- |
| ![Bow down with the stern still clear](phase-3/after-dive.jpg) | ![Bow emerging ahead of the stern](phase-3/after-rise.jpg) |
| ![Breaking water by the tower](phase-3/after-splash.jpg) | ![Foam receding down the casing](phase-3/after-break.jpg) |

[Just beneath the crossing](phase-3/after-through.jpg) · [Level at 35 m](phase-3/after-mid.jpg)

The quarter and bow views show broken white water along the casing, also visible in [U-570 photograph 158](https://www.uboatarchive.net/U-570/U-570_158.jpg). The photograph shows considerably rougher seas. It offers a qualitative comparison of location only. During descent the forward deck disappears before the stern, and the white water shifts towards the bridge. On ascent the bow appears first. The taller scope leaves a smaller disturbance once the bridge has cleared the surface.

The sampled contact line approximates width using the hull stations and a tapered bridge footprint. It follows vertical motion and pitch, with no exact roll or individual wave intersections. Some spray can intersect the plating or look like isolated flecks close up. Wake history follows a straight course and fades over distance. The camera crossing uses transparency, which can reveal submerged fittings without refraction. The darker Deep setting loses small details at a distance. These checks establish the observed appearance under the stated conditions. They cannot validate historical trim, optical properties or sea behaviour.

## Performance check

Chromium used software WebGL 2 (SwiftShader) in the cloud workspace. At 480 × 270 CSS pixels and device pixel ratio 1, each sample used the quarter view above, one warm-up and four timed frames spaced by 0.05 simulated seconds. A one-pixel readback forced completion of each frame. The table gives the mean elapsed time per frame. Lower is faster.

| Preset | Phase 2 | Phase 3 | Change | Spray / suspended particle limits |
| --- | ---: | ---: | ---: | ---: |
| Low | 577 ms | 635 ms | +10% | 240 / 480 |
| Medium | 1,230 ms | 1,416 ms | +15% | 640 / 1,280 |
| High | 2,059 ms | 2,366 ms | +15% | 1,280 / 2,560 |

The new effects cost time on every preset. The short software runs are too slow for smooth playback here and vary with machine load. Profile sustained performance on integrated and discrete desktop GPUs before drawing conclusions about real-time frame rates. Low reduces drawing resolution, grid density, wave layers and particle count and turns off shadows.

## Regression coverage

The [movement tests](../tests/movement.test.mjs) exercise every directed pair in 300 steps, including conflicting requests, exact endpoints, speed, pitch, forward travel and camera offset. They also check irregular elapsed times, long-running origin shifts, scope exposure, wake decay and the movement of the contact area. Existing tests retain round trips, the deepest orbit, hull geometry, pressure clearance and bridge access. The original two-mode tests now use each trip's duration and the four-mode depth table.

TypeScript and all 30 tests passed. The production and portable builds completed with a Vite size warning for the 639 kB JavaScript bundle. In Chromium the production viewer completed Surface → Periscope → Submerged → Deep → Periscope → Surface → Periscope → Surface. Checks covered depth and destination labels, disabled buttons, progress, orbit, zoom, reset, help, resizing, fullscreen and all presets. The page requested only its own HTML, CSS and JavaScript and logged no errors.

A slow frame at arrival briefly showed the new text colour over the old button background. The final build switches them together. With networking disabled, Chromium loaded the standalone HTML in memory, ran Surface → Periscope → Surface and confirmed the selected fill and label on both arrivals. Direct file navigation and desktop hardware acceleration were not tested.
