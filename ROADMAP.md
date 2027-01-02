# Development roadmap

Original German engineering records govern the design in all phases. Check actual construction against dated U 570 evidence. Apply the [permanent evidence order](HISTORICAL_REFERENCES.md#permanent-evidence-order) and [revisit earlier decisions](docs/evidence-review.md) as stronger sources emerge.

Phases 1 through 4 are implemented. The remaining milestones are confirmed future scope. Apply the [historical and visual standards](PROJECT_SPEC.md#standards-for-every-phase) throughout all eight phases. Capture baseline views before each significant modelling or rendering change and follow the [visual verification steps](AGENTS.md#every-significant-modelling-or-rendering-change).

## Phase 1 · Exterior and environment foundation — implemented

- [x] Modular strict TypeScript, Vite, Three.js, npm, static and offline builds.
- [x] Shared procedural exterior, animated ocean, atmospheric lighting and subtle motion.
- [x] Surface and Submerged destinations with animated Submerging and Surfacing transitions.
- [x] External camera, reset, help, fullscreen, resizing, graphics presets and basic tests.

## Phase 2 · Historical geometry and dimensional validation — implemented

- [x] Adopt the approved 67.10 m length. Compare the model with U-570 drawings, photographs and reports. Record sources and remaining uncertainty.
- [x] Refine the stem, stern, saddle tanks, deck, bridge, casing openings, diving planes and external fittings.
- [x] Define a tapered pressure envelope and six provisional longitudinal zones. Test assembled dimensions, pressure clearance and layout continuity.
- [x] Review [bridge access](docs/bridge-access.md), correct the obstructed side routes and check the closed upper hatch against the proposed control-room connection.
- [ ] Research follow-up across later phases includes yard-specific hull offsets, opening patterns, fittings, exact compartment boundaries and validation against dated views. See [research queue](HISTORICAL_REFERENCES.md#research-queue).

## Phase 3 · Expanded depth states, cinematic movement and water interaction — implemented

- [x] Make Surface running, Periscope depth, Submerged running and Deep running selectable. Keep operating modes distinct from transition states.
- [x] Animate cinematic pitch, forward movement, dives and ascents with progressive changes in light, water and visibility.
- [x] Add wake, splash, foam and turbulence matched to movement. Keep scope visual and browser-friendly. Engineering-accurate procedures are unnecessary.
- [x] Test every directed mode change, input locking, camera tracking, waterline crossings and performance across graphics presets.

See [Phase 3 evidence and limitations](docs/phase-3.md). Check frame times on desktop GPUs during subsequent visual work.

## Phase 3.5 · Exterior detail, rendering and animation — implemented

- [x] Separate the early rear platform gun, guard rail, aerials and insulators. Check the rungs, landing and narrow routes past the static displays.
- [x] Rebuild both gun exteriors and refine joins, casing recesses, coated steel and timber. Keep both displays inert.
- [x] Animate independent screws from continuous forward travel with a small submerged particle trail. Retain all Phase 3 controls, camera limits and water transitions.
- [x] Compare [18 pairs of inspection views](docs/phase-35.md), record preset costs and update the [reference register](HISTORICAL_REFERENCES.md#phase-35-exterior).
- [ ] Verify exact attachments, gun profiles and propeller material against additional primary evidence. Profile the added geometry on hardware, particularly on Low.

## Phase 3.6 · August 1941 exterior audit — implemented

- [Compare 17 matched views and their evidence](docs/exterior-audit.md). Separate capture evidence from inspection conditions and later British service.
- Recess the bridge floor, distinguish spray and wind deflectors, integrate the compass cover and reconstruct the central wire and bar rails with different forward ends.
- Record the six seat boards, lamp channels, intakes, aerial feed and deck drainage. Carry unresolved rail stations, intake details, markings and colour into future research.
- Preserve the existing 67.10 m hull, cameras, movement, sea and animated screws. Check crew clearance with the future body and collision model in Phase 4.

## Phase 3.7 · Historical hull and deck reconstruction — implemented

- [x] Compare the captured plan and US redraw, record the scale and review six transverse sections. Reconstruct the end profiles, sheer, deck breadth, saddle lobes, keel, planes and rudders.
- [x] Build slotted decking, steel ends, closed panels, housed mooring pairs, anchor well and separate side openings. Preserve the tower and moving screws. Sample the new contours for water contact.
- [x] Record [23 comparison pairs and section guides](docs/hull-deck-audit.md), evidence strength and the main-deck inventory.
- [ ] Check the measured 20–31% software draw-time increase on hardware. Profile the planking and casing on all presets before changing distant detail.
- [ ] Seek yard offsets, sharp end views, documented cover functions, shoulder fittings, markings and hardware performance profiles. Use the revised deck margins in Phase 4.

## Phase 3.8 · Operational exterior and foredeck — implemented

- [x] Separate existence, visibility and normal use in the [August 1941 fitting review](docs/underway.md). Check the drawings against inspection, capture and comparative photographs.
- [x] Clear the planking above the windlass, house the capstan and bollards, revise the leads, covers, anchor seat, timber joints and aerial supports at both ends.
- [x] Fair the forward shell between existing control points. Record 33 matched pairs and test the revised fit, hull and running scene.
- [ ] Seek dated underway close-ups, a deck plating schedule and yard sections through the capstan, anchor and stopper. Check the inferred terminal heights, crew clearances and frame times on hardware.

## Phase 3.9 · Historical periscopes and depth integration — implemented

- [x] Separate the forward control-room lookout, aft fixed-eyepiece tube, stationary supports and UZO pedestal. Record [primary evidence, conflicts and unresolved stops](docs/periscopes.md).
- [x] Stow both at Surface, Submerged and Deep. Allow independent selection, vertical movement and depth adjustment. Tie the surface effect to the raised instrument.
- [x] Verify both windows, the swept clearances and reversible travel. [Compare 30 views](docs/phase-39/review.html) including a plan overlay and both water crossings.
- [ ] Seek U 570 stop and guide dimensions, original optical drawings, better forward housing views and a dated ordinary sea fit. Check on a hardware GPU before tuning fine detail.

## Phase 3.10 · Historical underwater exterior and moving surfaces — implemented

- [x] Permanent German engineering priority and [whole-boat review queue](docs/evidence-review.md).
- [x] Section-based shoulder skins, comparative covers, wet contact checks and [matched inspection](docs/underwater.md).
- [x] Closed cheek and counter panels, static listening faces, shaped blades, supports, keel return and independent visual poses.
- [ ] Locate the missing specification, early yard offsets, dated dry views and detailed installation sheets. Reconcile the aft blade area and confirm cover pattern, guard landings, shutter returns and panel seams. Keep these questions open across later phases.

## Phase 4 · Interior structure, first-person movement, collision and cameras — foundation implemented

- [x] Build the [Phase 4 interior](docs/interior.md) from six rooms, five divisions, a separate enclosed tower and provisional flats. Compare the pressure boundary, deck levels and inspection measurements.
- [x] Support free first-person movement, collisions, safe hatch and ladder traversal and switching between interior and exterior cameras on a moving boat.
- [x] Implement climbing and descent on both sides, including a crouched transfer under the top rail. Check camera paths on both sides. Keep actual reach, hinges and clearances provisional.
- [x] Add a basic observation camera tied to the scope head and preserve the visitor's position when returning to the interior.

## Phase 5 · Detailed interior modelling and equipment interaction — incomplete · owner visual acceptance required

- [x] Refine all six rooms and enclosed tower using the [compartment evidence review](docs/interior-reconstruction.md). Compare the [22 paired views](docs/phase-5/review.html).
- [x] Add guarded lights, local dimming, differentiated finishes, services, furnishings, closed equipment and static machinery. Retain doors, ladders, optics and camera handoffs.
- [x] Separate body and eye height. Check access with the provisional 1.7272 m visitor, crouch and forward headroom.
- [ ] Seek German medical criteria, yard installation dimensions, cabin linings, watch-state photos, radio faces and paint schedules. Resolve door handing, coamings, frame stations and the 60/63 discrepancy.
- [ ] Revisit ordinary storage and furnishing interactions once travel and clearances are established. Profile real GPUs with all doors open. Keep military equipment inert.

### Phase 5.1 · Reconstruction review

- [x] Register A 01015, compare the transverse sections, revise the flats, openings, machinery, living spaces, tower and services. Record [source limits and discrepancies](docs/phase-51/audit.md).
- [x] Capture [matched views and the visitor route](docs/phase-51/review.html). Supply [section and plan overlays](docs/phase-51/overlay.html).
- [ ] Resolve remaining equipment and installation details against original sheets, especially the receiving equipment, tower, end supports, pipe cards and steering gear. Repeat close inspection with doors open.
- [ ] Obtain the owner’s visual acceptance of historical fit, clipping, materials, lighting and density. Phase 5 stays open until then. Do not start Phase 6 on the strength of automated checks.

### Phase 5.1A · Forward compartment only

- [x] Register the forward envelope and frame 70. Rebuild the stepped sole, stowage, closures, berths, overhead gear and patrol stores. Record [evidence and limitations](docs/phase-51a/audit.md).
- [x] Compare [19 fixed cameras and eight walking views](docs/phase-51a/review.html) with the [plan and section overlay](docs/phase-51a/overlay.html).
- [x] Owner reviewed the forward room and requested progression to the accommodation. Retain the open installation, packing and rendering questions in its audit.

### Phase 5.1B · Forward accommodation and communications

- [x] Compare frames 50½–63 against [G and the surveys](docs/phase-51b/registration.md). Reconstruct the captain’s berth, wardroom, chiefs’ quarters, wireless and listening spaces, port washroom and starboard store.
- [x] Check [matching views and traversal](docs/phase-51b/review.html) and [overlay the section](docs/phase-51b/overlay.html).
- [ ] Check the [remaining installation uncertainties and rendering cost](docs/phase-51b/audit.md) when better evidence or hardware is available.

### Phase 5.1C · Forward interior refinement

- [x] Check both forward sections together. Correct curtain coverage, stowage, bedding, cable and pipe routing, lighting and passage clearance. See the [review record](docs/phase-51c/audit.md).
- [x] Revisit room 5 after owner feedback. Remove speculative curtains and their rails, fit covered lamps to the lining and check overhead clearances. See the [follow-up audit](docs/phase-51c/lighting/audit.md).
- [x] Revisit the WC, round hatch approach, No. 2 battery switch bay, forward bedding and packed provisions. See the [cleanup audit](docs/phase-51c/cleanup/audit.md).
- [x] Restore gathered berth and WC curtains to the requested lengths. Refine the sanitary control and check the passage. See the [privacy review](docs/phase-51c/privacy/audit.md).
- [x] Separate the upper and lower curtains in each stacked pair. See the [berth fit check](docs/phase-51c/privacy/bunks.md).
### Phase 5.1D · Control room

- [x] Rebuild the port machinery, navigation desk, starboard stations, distribution lines and bulkhead fittings. See the [evidence audit](docs/phase-51d/audit.md).
- [x] Give the interior camera a restrained response to diving and surfacing while preserving its local eye and the periscopes.
- [ ] Review matched views with the owner and check installation drawings and hardware performance before continuing beyond control.

### Phase 5.1E · Galley and petty officers’ accommodation

- [x] Clear the frame 39 bulkhead and check [both sides of the hatch](docs/phase-51e/audit.md#frame-39-clearance).
- [x] Register room III, correct the berth count and plate sizes, refit the working sides and check the [visitor views](docs/phase-51e/audit.md).
- [ ] Check the short berth bays, outboard W.C. access and lighting against installation drawings. Review with the owner before the diesel room.

### Phase 5.1F · Enclosed conning tower

- [x] Keep the bridge and tower visible through both [upper hatch transfers](docs/phase-51f/hatch/review.html).
- [x] Register the shell, rebuild the fixed-eye station and instrument groups, check both ladder transfers and record the [matched inspection](docs/phase-51f/audit.md).
- [ ] Recheck against installation sheets for the winch, chair, lamp and instrument panels. Obtain visual acceptance.

### Phase 5.1G · Diesel room

- [x] Fit and animate both banks, tie shutoff to diving, adopt the posted speeds and add Shift to run. See [inspection](docs/phase-51g/audit.md).
- [ ] Verify the valve gear against a builder’s detail drawing and review with the owner before the next compartment.

### Phase 5.1H · Aft motor and torpedo room

- [x] Register the after door against A 01015, model the steering assembly, refine the motor and compressor stations and check the [working aisle and patrol stowage](docs/phase-51h/audit.md).
- [ ] Review the final compartment with the owner. Check rear machinery mounts and cable runs against installation sheets and profile the aft view on hardware.

## Phase 6 · Audio, machinery animation and atmosphere

- [ ] Add surface ambience, diesel and electric machinery audio and synchronised machinery animation.
- [ ] Add spatial interior audio and progressively stronger hull creaking at depth.

## Phase 7 · Optional cinematic scenarios

- [ ] Include an optional crash dive scenario independent of ordinary depth changes.
- [ ] Allow the visitor to start or stop a depth charge attack independently of exploration.
- [ ] Include muffled explosions, vibration, hull creaking and optional visual disturbances.
- [ ] Restore normal exploration immediately on stop without a restart or location change. Test repeated starts and stops in both cameras, including during movement.
- [ ] Keep all events optional. Exclude combat objectives, compulsory events and damage penalties.

## Phase 8 · Historical review, visual refinement, optimisation and deployment

- [ ] Revisit the aft exterior shutter outline, casing return and seam against a dated stern installation drawing. Keep all five shutters closed and static.
- [ ] Reconcile outstanding evidence and document unresolved approximations. Review visuals, accessibility and usability.
- [ ] Profile integrated and discrete GPUs, optimise quality levels and resource use, and test desktop browsers.
- [x] Configure [GitHub Pages](.github/workflows/pages.yml) to publish the production build on pushes to main and manual runs.
- [ ] Validate static deployment, offline packaging, release documentation and regression coverage.

## Optional environments · future milestone, timing open

- [ ] Keep underway at sea as the primary experience across all four running depths.
- [ ] Research an in-port configuration for a stationary boat with boarding access, deployed moorings and appropriate exterior changes.
- [ ] Separately establish the location, date and historical configuration of a submarine pen or bunker. Support exploration of the stationary boat and the surrounding structure.
- [ ] Reuse the shared vessel and separately authored fittings where practical. No harbour, bunker, docking or configuration switching is part of Phase 3.8.
