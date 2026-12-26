# Phase 3.5 · Exterior inspection

Start with the [previous rear platform](phase-35/before-platform.jpg), [revised platform](phase-35/after-platform.jpg) and [opposite side](phase-35/after-rail.jpg). The aft barrel clears the top rail. The paired leads are outboard of the display and the ceramic strings are aft of the basket. A wire can still cross the barrel in a photograph of the model because they are at different distances from the camera.

The [historical register](../HISTORICAL_REFERENCES.md#phase-35-exterior) compares the positions and profiles with the early class drawings, U-570 inspection photographs and reports. The mount details, cable leads, surface finishes and blade shape remain reconstructions. No interior, operational gun mechanisms or changes to the depth controls are included.

## Comparison views

The two builds use the same [camera table](phase-35/cameras.json). Each entry gives an eye, a target and a vertical field of view in degrees. Add the controller's rebased X to the eye and target X and subtract depth from each Y. Keep the world up vector vertical. These inspection poses bypass the normal orbit limits.

Use Chromium with WebGL 2, Medium at 960 × 540, device pixel ratio 1, default sun, swell, shadows, lighting and fog. Start a fresh World and DiveController with a deterministic random sequence (initial seed 4952, multiply by 16807 modulo 2147483647 and divide by 2147483647). Advance in 0.05 s steps, updating the world with eye height 3 m minus current depth. Capture Surface at 4 s. Then request Submerged, advance 18 s and capture the last six entries in the camera file at 35 m. Update the world with zero elapsed time and the actual eye height for each draw. The baseline is commit bb334fc. Both builds used the same rendering modules as their application, without the controls overlay.

| View | Phase 3 | Phase 3.5 | Inspection notes |
| --- | --- | --- | --- |
| Rear platform | [Before](phase-35/before-platform.jpg) | [After](phase-35/after-platform.jpg) | Three short porcelain bodies on each aft lead sit beyond the basket. The continuous rail and the two side transfers remain in place. |
| Rail clearance | [Before](phase-35/before-rail.jpg) | [After](phase-35/after-rail.jpg) | The barrel now passes above the rail. At this angle the near wire crosses the silhouette of the gun. The platform view shows the lateral separation. |
| Deck gun | [Before](phase-35/before-gun.jpg) | [After](phase-35/after-gun.jpg) | The 8.8 cm display has a stepped outer jacket, covered optics, handwheels and a screened, flanged pedestal. |
| Mounting | [Before](phase-35/before-mount.jpg) | [After](phase-35/after-mount.jpg) | Compare the side wheels and curved supports with inspection photograph 2. The bolt spacing, covers and casting details remain estimates. |
| Tower | [Before](phase-35/before-tower.jpg) | [After](phase-35/after-tower.jpg) | The gun sits higher on its column. Both aft leads descend from the screen. Grilles and deck fittings have rounded edges. |
| Foredeck | [Before](phase-35/before-deck.jpg) | [After](phase-35/after-deck.jpg) | The new deck grain runs fore and aft. Check the narrow passage between the mounting and each rail. The deck seams suggest drainage without open slots. |
| Side passage | [Before](phase-35/before-passage.jpg) | [After](phase-35/after-passage.jpg) | Approach to the rungs from aft. The narrow upper landing still requires a crouched transfer under the rail. First-person movement remains future work. |
| Stem | [Before](phase-35/before-stem.jpg) | [After](phase-35/after-stem.jpg) | The rims of the dark recesses follow the taper. Their layout and the starboard anchor position remain provisional. |
| Screw detail | [Before](phase-35/before-screw.jpg) | [After](phase-35/after-screw.jpg) | A rounded cowl and three curved blades replace the polygonal screw. The finish reflects the uncertain alloy and coating. See the clip below for motion. |
| Both screws | [Before](phase-35/before-pair.jpg) | [After](phase-35/after-pair.jpg) | The screws rotate in opposite directions around the lines from their centres to their respective shaft roots. |
| Stern gear | [Before](phase-35/before-stern.jpg) | [After](phase-35/after-stern.jpg) | Look beneath the planes, between the bearings and rudders. The supports and angles are still approximate. |
| Bow plane | [Before](phase-35/before-planes.jpg) | [After](phase-35/after-planes.jpg) | The existing plane remains in place. The casing above it now has shaped opening rims and intermittent wear. |
| Starboard | [Before](phase-35/before-starboard.jpg) | [After](phase-35/after-starboard.jpg) | The complete 67.10 m exterior. Check the early single gun platform, the aerial runs and the rail spans. |
| Port | [Before](phase-35/before-port.jpg) | [After](phase-35/after-port.jpg) | The opposite broadside preserves the early tower silhouette. Thin wires and fittings can alias at this distance. |
| Bow quarter | [Before](phase-35/before-forward.jpg) | [After](phase-35/after-forward.jpg) | The painted casing and timber catch the surface light differently. The bow wave and spray use the same Phase 3 system. |
| Stern quarter | [Before](phase-35/before-aft.jpg) | [After](phase-35/after-aft.jpg) | The two aft wires lead away from the platform. Wake, pitching and the original orbit camera remain unchanged. |
| Submerged | [Before](phase-35/before-submerged.jpg) | [After](phase-35/after-submerged.jpg) | At 35 m the unchanged water lighting and fog mute surface details. Compare the tower silhouette with both surface broadsides. |
| Underside | [Before](phase-35/before-bottom.jpg) | [After](phase-35/after-bottom.jpg) | The saddle shoulders and keel remain in the original positions. Deep shade limits inspection of details on the underside. |

## Rotation check

[Watch the submerged starboard and port screws](phase-35/propellers.mp4). This silent inspection clip uses 36 rendered frames at about 21 frames per simulated second, with the camera fixed relative to travel. The particles reset on replay. It illustrates movement independently of the test machine's display speed.

In Chromium, samples of the starboard mesh's angular change per simulated second gave 5.032 rad/s on Surface, 2.856 at Periscope, 2.448 at Submerged and 1.904 at Deep. From the close stern views both hubs stayed centred as the blades changed orientation. Automated tests check both centres, axes, opposite directions, tip radius, clearance from planes and rudders, and continuity through the 2,048 m origin change. Rotation follows the travel curve. At very low frame rates three identical blades can appear to turn slowly or backwards.

## Access and limits

Triangle checks include the approach from aft, rungs and toe room, transfer below the rail, bridge, platform, closed hatch and the deck beside both sides of the forward gun. The new deck passage samples span 0.46 m laterally on each side from X 6.50 to 9.05 m. Beside the fairwater the two checked strips measure only 0.28 m across at 1.32–2.96 m above the water datum, from X 0.70 to 5.00 m. These checks do not certify the full deck as walkable. The path narrows sharply at the fairwater, the side transfer needs a crouch, and the sloping leads limit headroom near the ends. Phase 4 still needs body, reach, camera and swept collision checks.

The guns, rail and wires were checked from contrasting angles and against selected exclusion volumes. There is no exhaustive collision proof. Framing and wires share attachment points at the screen. The simulated openings have shallow rims with opaque dark centres. Plank seams, welds, contact shade and sky reflections are shader approximations. Thin edges can shimmer, small details can lose contrast in shade and the ocean can hide the lower hull. Exact surface wear, underside geometry, attachment details and historical materials need further evidence.

## Browser performance

Mean milliseconds per rendered frame, lower is faster. Chromium WebGL 2 used SwiftShader on the same cloud CPU. One warm-up and five timed renders per preset used the forward quarter camera at 4 s, with a one-pixel synchronous readback per frame and no simulation steps between draws. The viewport was 480 × 270 at device pixel ratio 1. Low scales it to 75%. The ordered repeat ran the baseline and revision back to back without concurrent test runs.

| Preset | Original first run | Revised first run | Original repeat | Revised repeat | Repeat change |
| --- | ---: | ---: | ---: | ---: | ---: |
| Low | 430.0 | 916.0 | 479.4 | 566.1 | +18.1% |
| Medium | 942.4 | 1265.9 | 1096.1 | 1122.6 | +2.4% |
| High | 1378.9 | 1846.6 | 1461.5 | 1535.6 | +5.1% |

Other CPU work overlapped the first revised run. These short samples include software rasterisation and readback stalls. Frame time increased in all three repeat samples, with the largest relative cost on Low. Profile the extra geometry and shading on actual desktop GPUs before drawing conclusions about real-time performance. Other browser engines and high-density screens remain untested.

## Validation

Node 24 ran all 33 automated tests successfully. TypeScript, the production build and offline packaging passed. Vite warned about the 654 kB minified JavaScript chunk. The inspection images and clip live under docs and do not enter the application bundle.

Chromium completed two production round trips, Surface → Periscope → Submerged → Deep → Periscope → Surface and the reverse sequence. The ten transitions reported the expected destination, input lock, progress and final depth. Orbit, zoom, reset, help, fullscreen, resize and switching High → Medium → Low worked. The console showed no errors and the production page requested only local HTML, JavaScript and CSS. With networking disabled, the portable HTML loaded from memory and completed Surface → Periscope → Surface. Direct file opening and physical GPU frame rates were not tested.
