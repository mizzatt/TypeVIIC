# Type VIIC Virtual Submarine

## Experience

Build an immersive historical simulation of an early wartime standard German Type VIIC. A visitor will be able to explore freely inside and outside the moving boat, choose an operating depth and optionally start or stop cinematic scenarios. Historical exploration and atmosphere are the focus. No combat objectives, damage penalties or compulsory events belong in this experience. Engineering-accurate operating procedures are outside scope.

The owner expects Codex tasks to handle development, testing and maintenance. Keep instructions approachable for someone who does not develop software.

## Standards for every phase

Historical accuracy, realistic rendering and immersive exploration are permanent priorities. Apply them to each change within the current [roadmap](ROADMAP.md) phase. Improve the affected parts progressively. Phase 8 brings the work together for final review.

### Historical configuration and evidence

Original German engineering records govern design across the entire project. Use this order for every phase, past and future, including hull, fittings, equipment, machinery and interiors.

1. Original German construction drawings, lines, transverse sections, installation drawings and engineering specifications.
2. Kriegsmarine technical manuals, construction requirements and technical personnel records.
3. Contemporary German yard records, production specifications and documented design revisions.
4. German period photographs of construction and operational appearance.
5. Contemporary Allied inspections and measurements, particularly of U 570.
6. Documentation and photographs of compatible early Type VIIC boats.
7. Other Type VII variants only where the same construction can be demonstrated.
8. Survivors, restorations, specialist research and detailed models.
9. Dedicated simulations such as UBOAT and Wolfpack for visual comparison only.

Use drawings to establish intent and dated photographs and boat records to establish the actual August 1941 fit of U 570. Preserve reliable boat-specific evidence when a general design disagrees. Investigate series or yard variation, revision, refit, measurement datum and interpretation before resolving the discrepancy. Record remaining conflicts. Use compatible early boats beyond U 570 and explain their applicability. Reopen previous decisions whenever stronger evidence emerges. Track these in the [retrospective register](docs/evidence-review.md).

Use the early wartime Type VIIC with **U-570 in its 1941 configuration** as the principal historical reference. Consult original drawings, contemporary photographs and inspection documentation wherever available. Distinguish the wartime fit from changes made after capture. Keep one consistent configuration. Any feature drawn from a later variant or refit needs a documented justification.

Maintain the [historical reference register](HISTORICAL_REFERENCES.md) by major component. Record the boat, date, configuration and source location, including drawing numbers, photograph identifiers or report pages where available. Check proportions, placement, materials, construction and crew access to equipment and fittings.

| Evidence status | What to document |
| --- | --- |
| Historically supported | The detail visible or stated in the source and the limits of that observation. |
| Reconstruction choice | The model decision, the evidence behind it and any assumptions needed to apply it to the 1941 configuration. |
| Unresolved approximation | The uncertain dimension, feature or relationship, conflicting evidence and what would resolve it. |

Leave unsupported details open. Never invent a fitting, measurement or explanation to fill a gap in the record.

### Operational configuration for all modelling

For every interior and exterior component, document existence, external or room-side visibility and normal operational state separately. Identify what is fixed, retractable, removable, protected by a cover or concealed. Record the support for shape, placement, access and any change of state. Distinguish surface views from sections through equipment. Treat construction, loading, maintenance, inspection, salvage and harbour photographs as evidence of those conditions. Seek evidence of normal running before adopting the same arrangement at sea. Where evidence is weak, minimise projections, document the uncertainty and keep variable parts independently maintainable.

### Visual target and asset rights

Aim for the realism and immersion of dedicated submarine simulation games while keeping the experience responsive in a browser. Avoid a cartoon, plastic or simplistic procedural appearance, especially at first-person distances.

- **Materials and construction.** Use physically based materials with realistic roughness, textures and normal maps. Distinguish painted steel, exposed metal, brass, rubber and timber. Round edges where appropriate, show how parts join and place weathering, corrosion and wear where exposure and use would cause them.
- **Light and water.** Improve natural lighting and colour reproduction, environmental reflections, contact shadows and ambient occlusion. Show how water interacts with the boat and changes the appearance of wet surfaces. Account for underwater light attenuation and visibility as depth changes.
- **Geometry and licensing.** Prefer procedural geometry when it meets the visual target. Licensed external textures and detailed 3D assets may be used for meaningful improvements. Verify redistribution rights for every external asset, including use in the repository, website and offline viewer. Document the source, creator, licence and required attribution. Permission to consult a historical reference does not establish permission to distribute it.

### Visual acceptance

For every significant modelling or rendering change, capture matching overview and close-up views before and after implementation. Hold the camera, viewport, lighting, depth, motion state and preset constant for each pair. Compare the model with the relevant historical views and inspect it from several angles for intersections, gaps and visual artefacts.

Follow the [verification steps](AGENTS.md#every-significant-modelling-or-rendering-change). Report the comparison views, reference findings, measured performance across Low, Medium and High, remaining inaccuracies, visual limitations and checks that could not be completed. Automated tests establish only the properties they check. Claims of historical accuracy or photorealism require sufficient historical and visual evidence.

## Implemented through Phase 4 · Phase 5 under review

- One procedural exterior in an animated ocean, with sunlight, sky, fog, wave motion, underwater colour and lighting. Maintain a full-viewport scene and compact controls for modes, state, depth, help, reset, fullscreen and three quality levels.
- A damped external camera with bounded zoom, resize handling and a shared vessel model. Four selectable destinations share a controller. Submerging and Surfacing are temporary states with conflicting requests locked out.
- The owner-approved baseline is 67.10 m overall, 6.20 m beam and 4.74 m calm-water draught. The pressure envelope is 50.50 m long with 4.70 m maximum diameter. Keep one world unit per metre and the existing axes.
- Use the 1941 U-570 evidence as a comparison for the early configuration. The exterior remains an approximation. The walkable rooms use estimated opening stations and a tapered pressure envelope. See [historical evidence](HISTORICAL_REFERENCES.md) for derivation and open questions.

The [bridge access study](docs/bridge-access.md) preserves separate side rungs, a shared open bridge and rear platform, and a closed hatch above the enclosed tower. Phase 4 connects the two internal hatches and both banks of rungs. Preserve historical restrictions on movement and avoid adding unsupported gates, floor openings or modern safety fittings.

### Operating modes and water interaction · Phase 3

Surface running, Periscope depth, Submerged running and Deep running connect directly in every direction. Preserve continuous forward travel, variable speed, smooth pitch and stabilisation, visible water disturbance at the hull, bridge and scope, and depth-dependent lighting and visibility. The orbit camera stays available throughout.

The [motion study](docs/phase-3.md) records the original settings. Phase 3.9 supersedes the old single periscope depth. All four values are visual displacements below the calm surface. They imply no verified operating or safety limits.

### Exterior detail and animation · Phase 3.5

Keep both gun models as static museum displays. Exclude firing, targeting and functional mechanisms. Preserve the single early aft platform, continuous top rail and the clearances around the aerials, grab rails and deck paths. Check against the [matched views](docs/phase-35.md) when revising fittings or surface finishes.

Keep both propellers independent of the static hull. Rotate around their inclined local shafts, tops moving outboard during forward travel. Use the existing smooth travel signal across all four modes, with restrained particle trails below water. Rotation and wash convey movement visually. No propulsion calculations or additional controls are required.

### August 1941 exterior · Phase 3.6

The [exterior audit](docs/exterior-audit.md) links each correction to evidence and matching camera views. The bridge has an inset timber surface, a metal spray shelf, a separate wind flange and three seat boards per side. The compass cover blends into the forward tower base. Flexible lines span the tower between braced ends and lower rigid bars flank the gun. The exact rail stations and fitting profiles are reconstructions. Keep later British service markings out of the August configuration. The emblem location, original finish and draught marks remain open.

### Hull and deck reconstruction · Phase 3.7

Use the [hull and deck study](docs/hull-deck-audit.md) and its [closure inventory](docs/phase-37/closures.csv) for future access work. The exterior now has a profiled casing, separate port and starboard drainage banks, slotted decking with metal ends, six pairs of housed bitts and a revised stern. Preserve the manual-based bridge separation, the common pressure envelope and the independent shaft axes. The main-deck covers are static representations. Verify the underlying openings, hinge travel and headroom before making any accessible.

### U 570 underway · Phase 3.8

The [operational review](docs/underway.md) governs the sea scene and supersedes earlier assumptions about deck machinery and fittings. Preserve the clear planked surface over the windlass, low capstan seat, six housed bollard pairs, closed panels, seated starboard anchor and early aerial arrangement. Retain the 67.10 m baseline, pressure envelope, fixed display poses and four-mode motion. The [surface inventory](docs/phase-38/covers.csv) records reconstructed lids. It cannot establish the openings or equipment underneath.

### Historical periscopes · Phase 3.9

Preserve the [two instruments and their source record](docs/periscopes.md). The forward search scope belongs to the control room. The tapered aft attack scope has a fixed-height viewing station in the enclosed tower. Preserve the two stationary stands and separate UZO pedestal without binoculars. Keep raised inspection poses separate from ordinary running.

Both scopes stow at Surface, Submerged and Deep. At Periscope only the chosen tube rises. Allow selection while settled, with smooth vertical travel and continuous displacement during a switch. Derive the depth from the actual window centre and a configurable cinematic clearance above calm water. Check the resulting surface contact and the cap heights. Preserve this exterior behaviour when adding interior viewpoints later.

### Underwater exterior and movement · Phase 3.10

Use German section and arrangement evidence for the external tank shoulders, stock locations and visible stern supports. Track unresolved discrepancies in the [underwater audit](docs/underwater.md). Preserve the existing pressure envelope, dimensional baseline and window-based depths. The forward planes remain permanently mounted below the tubes. Fore and aft pairs take opposing cinematic cues and settle at steady depth. Twin rudders accept an independent visual turn cue for future changes of course. No new course mode is present.

The four forward and single aft exterior shutters stay closed and follow the skin. The listening faces and all military display equipment are static. No control procedures, functional equipment, interiors or new scenarios are part of this phase.

### Historical interior and first person · Phase 4

Keep the [connected foundation](docs/interior.md) in the vessel frame. Preserve six rooms, dished control-room divisions, lighter flat bulkheads elsewhere, and the constrained paths between major fittings. Keep both periscope stations distinct. Support the surface deck, bridge, ladder transfers, return-before-dive choice and interior exploration at every depth. Scope views use the raised optical windows and preserve position. Movement is a visitor aid. Equipment remains inert.

### Detailed interior · Phase 5

Review the interior one compartment at a time. Retain the [forward room under patrol conditions](docs/phase-51a/audit.md). The [forward accommodation record](docs/phase-51b/audit.md) supersedes earlier provisional room 5 layouts. Keep its communications equipment static and its provision store separate from the port washroom. Preserve the distinction between the permanent flat, four trench reserves and two extra reserves under temporary boards. Require owner visual review before moving to the next compartment.

Use the [registered arrangement](docs/phase-51/registration.md), [assembly audit](docs/phase-51/audit.md) and [matched camera pairs](docs/phase-51/review.html) for future work. They supersede conflicting prototype stations, sloping floors and booth labels in the [earlier study](docs/interior-reconstruction.md). Preserve the separate listening and wireless benches, accommodation by rank, galley opposite the heads, optical stations, enclosed motor boards, twin G.W. engine banks and closed end housings. Recheck fittings against normal underway evidence before adding labels or concealed parts. Retain room lighting control and a dry cabin at every depth. Keep total standing height provisionally at 1.7272 m and eye height at 1.562 m. This visitor choice establishes no historical recruitment limit.

## Confirmed future requirements

### Optional harbour and submarine bunker environments

- **Underway at sea** remains the primary simulation, with Surface, Periscope, Submerged and Deep running.
- **In port** will offer a stationary boat with researched mooring gear, appropriate deployed or removed fittings and boarding access.
- **Submarine bunker** will let the visitor explore a stationary boat and its surroundings in a historically researched pen. Establish the site, date, structure and compatible vessel configuration through separate research before modelling. No claim is made here that U 570 visited a particular pen.

Plan these as optional future settings. Their schedule, environment selection and any docking work are outside Phase 3.8.

### Free exploration · Phases 4 and 5

Preserve the connected walk, collisions and camera switch. Maintain a coherent location relative to the moving submarine. Keep the observation cameras aligned with the modelled optics. Provide interactive hatches, ladders, lighting and equipment. Refine room layouts and fittings against documented evidence.

### Audio and atmosphere · Phase 6

Add surface ambience, diesel and electric machinery sounds, animated machinery, spatial interior audio and hull creaking that becomes more pronounced with depth. Keep normal audio independent of scenarios.

### Optional cinematic scenarios · Phase 7

Include an optional crash dive scenario, separate from normal changes of depth. Provide a user-controlled depth charge attack scenario for atmosphere. The visitor can start and stop it independently of normal exploration. Include muffled explosions, vibration, intensified hull creaking and optional visual disturbances. Stopping must remove the scenario effects and restore normal exploration at the user's current location without a restart. Preserve normal camera, depth and navigation behaviour. Never impose damage penalties, compulsory events or combat goals.

### Review and release · Phase 8

Review historical evidence, polish visuals, optimise resource use and test deployment on modern desktop browsers. Keep all experience features usable without an account, API key, paid service or application backend.

## Engineering and acceptance

Use Three.js WebGL, strict TypeScript, Vite, HTML, CSS, npm and GitHub. Keep dependencies minimal. Extend the module boundaries in [ARCHITECTURE.md](ARCHITECTURE.md), including the single shared model and central configuration. Avoid unnecessary geometry and rendering passes. Dispose resources on replacement and teardown.

A clean checkout must install, type-check, test and build. Follow the README browser checklist when available. Report actual results, limitations and untested areas. Maintain evidence, regression tests and [milestones](ROADMAP.md) with each change. Implement only the phase requested.

### Historical acceptance for the whole vessel

Apply the existing evidence hierarchy retrospectively and in every future phase. Suitable original German construction drawings govern visible geometry. Equipment and installation sheets govern shape, scale, placement and mounts. Register sections and plans to the vessel datum before modelling. Audit inherited dimensions, including prototype values. Correct existing work where better evidence contradicts it. Keep a record of measured dimensions, scaled readings, overlays, discrepancies and the resulting changes. Inspect matching close and visitor views. Citations and passing tests alone cannot demonstrate compliance. Use assumptions only after a reasonable search for suitable evidence. Record every significant uncertainty, inaccessible source and unresolved visual issue. Resolve correctable historical errors and visible defects before declaring completion. Phase 5 remains incomplete pending the owner's visual acceptance.

### Phase 5.1C · Forward review

Keep the [forward interior review](docs/phase-51c/audit.md) with the two compartment registrations. Preserve the offset round-hatch approach, the forward door swing and the separate store. The owner’s [privacy revision](docs/phase-51c/privacy/audit.md) supersedes the earlier curtain removal. Gather the captain’s curtain beside the coat. Finish that curtain and the WC curtain just above the sole and each berth curtain at its own bunk base. Give each stacked bunk its own frame-length rail and separate cloth. Preserve the open passage and distinguish these requested reconstructions from verified U 570 details. The owner has authorised [control room reconstruction](docs/phase-51d/audit.md). Keep the interior eye anchored to the vessel and apply partial gaze stabilisation during trim changes. Keep optical views independent. Hold subsequent rooms for review.

### Room III evidence

Keep the [galley and mess registration](docs/phase-51e/audit.md), eight petty officers’ berths, surveyed range plate sizes and clear route between the offset control hatch and machinery door. Revisit curtains, sanitary access and lamp placement when stronger installation evidence becomes available.

### Enclosed tower fit

Preserve the [registered tower](docs/phase-51f/audit.md), its enclosed dimensions, aligned seat and fixed eye, separate search station and clear ladder transfers. Treat both covered hatches and the occupied footprint as constraints on later equipment work.
