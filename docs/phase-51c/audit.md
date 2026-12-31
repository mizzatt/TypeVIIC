# U 570 · Forward interior review

**Archived first pass at 4891239.** The [accommodation revision](lighting/audit.md) supersedes the curtain, collision and light details below. See the [updated images](lighting/review.html).

**Original comparison.** The [comparison viewer](review.html) opens locally. Drag the divider or choose either version. Views 1–4 show the sanitary bay and provisions, 5–14 the stations and accommodation, 15–19 the connecting hatches, 20–29 the forward compartment and 30 the dimmed wardroom. The final 16 frames follow a single visit.

![Privacy rail seen from the passage](after-privacy.jpg)

## What the evidence supports

Keep the August 1941 German patrol interpretation, 67.10 m overall, X forward, Y up, Z starboard. See the [German yard plan A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm), [Taylor survey drawing](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm), [room 5 readings](../phase-51b/registration.md) and [frame 70 readings](../phase-51a/registration.md). No change to shell, floors, frame locations, visitor scale or operating states. The original plan takes precedence for layout. The manual’s frame 60 endpoint remains inconsistent with the drawing and the [British subdivision table](https://www.uboatarchive.net/U-570/U-570BritishReport.htm).

### Washroom · views 1–3, 17–18

G shows **Abort u. Waschraum** on the port side opposite provisions. The [German manual](https://www.uboatarchive.net/Manual/Manual.htm) A.II supports a pump toilet and hand water pump. The British salvage description of food in a crew WC does not locate a privacy fitting. I found no installation elevation or dated photograph establishing the entrance closure. The rail and gathered cloth are a reversible interpretation of the owner's requested privacy treatment. A screen or door remains possible.

All measurements here are from the model. The old 224 × 271 mm hanging cloth was over the basin. The clear gap between jambs is 448 mm, with 1.58 m from the sole to the lintel before the sill. The new rail runs across the opening at Y −0.323 and Z −0.413. Six rings carry a 1.478 m nominal drop with folded edges and a hem about 7 cm above the sole. The fabric is a double-sided surface with rounded bound edges. The static gathering occupies 163 mm along the rail at the aft end. The narrowest row measures 685 mm, leaving about 237 mm beyond the opening. Width is measured along each folded row, excluding vertical sag. Drawing the cloth across the opening would still leave fullness. No simulated sliding or fabric dynamics.

The panel hangs from the rail on the passage side of the jambs, clear of the basin, forward pump crank and door. The wash plate now sits on its frame face. Brackets reach the frame, the pump has a backing and the basin has an underside support and drain. Exact sanitary hardware, plumbing, colours and plate finish are uncertain. The opening gives a view into the stall from the passage. The gathered gap is too narrow for the visitor's shoulders.

### Component checks

[US inspection report](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) · [Inspection photographs](https://www.uboatarchive.net/U-570/U-570Photographs.htm) · [Equipment and photographic register](../phase-51b/audit.md) · [Bow stowage and patrol evidence](../phase-51a/audit.md)

| Views and evidence | Observed issue and correction | Limit of the reconstruction |
| --- | --- | --- |
| 4, 21, 26 · G, British salvage inventory and U 93 provisions account in the bow register | Set tins and straps back from the rails. Wrapped the top parcels. Seated upper crates on their bindings at 272 mm pitch and moved a tray off a bunk brace. | Quantities, stacking, produce and bindings illustrate possible packing. The store remains separate from the WC. |
| 5–7 · G Funk and Horch, manual A.V, British W/T and listening inventories | Joined spring ends to the headset yokes, curved the lead back to its socket, separated coincident cable returns, recessed the upper case backs and fitted the hood scale surround. Added small index marks and shaded lamp ends. | Receiver and bearing equipment remain distinct static displays. No calibrated scales, inferred circuit functions or verified headset model. |
| 8–14 · Section 55, P14–16 and US berth count | An end locker extended aft through the listening screen. Its edge now starts at X 8.7085 beyond the X 8.65 partition. Removed coincident posts, lowered cupboard heads below the sloping lining and moved the folded kit clear of the loose cover. Paired curtains flank the captain's desk. | One captain, three wardroom and four senior crew places retained. Curtain type, kit, wood finish, bedding and small personal cloths are illustrative. |
| 15–19 · US opening dimensions and G divisions | Checked both leaves open and shut. The round throat remains offset to port. The rail and desk allow for that approach. When approached from aft, the rectangular door opens into the forward room. | Existing movement rules apply. Workstations, bunks and the stall are viewed from accessible positions. |
| 20–25, 28–29 · Section 70, US II.B.14 and P10 | The bow mattress edges passed through the locker faces. Moved the locker set 58 mm outboard, adjusted bracing to the shell and narrowed the pads. Piping, crowned pillows and folded layers vary by berth. | Retained 12 places, the stepped sole, two upper and four lower reserves. The later Graph meal image informs the appearance of draped cloth only. |
| 27 · P10–12 | Three coincident pipe ends now meet the transverse piece separately. Two lower returns turn at different heights. The central faces remain unobstructed. | Visible routing only. No verified installation sheet, moving parts or weapon operation. |
| 14, 20, 30 · US II.H and inspection photos | Raised the cross-passage light above the standing eye. Lamp housings now expose a smaller lens through an open underside. Forward lamps ease out at the five-light selection boundary. | Existing contact shading and procedural fabric weave. Recesses can be dark and the limited light pool can still shift as the visitor moves. |

![Senior crew berths after the cover correction](after-chief.jpg)

## Repeating the checks

The [camera file](views.json) records X, Z, crouch flag, yaw and pitch in radians, then an optional zero-based open leaf (3 or 4) or −1 for local dimming. Compare against d312127. Both sets use the real Movement and FirstPerson classes settled over 30 × 50 ms, surface at rest in local coordinates, 68° vertical field, 960 × 540 antialiased WebGL and normal room lights unless indicated. Fixed comparisons isolate the shared interior layer without a graphics preset, animated world or UI. The last frames use the complete application with keyboard input, controlled frame time and sampled rendering in Chromium. The camera turns at stops along the route. This is a continuity check, not real-time playback.

A first walkthrough stopped after the round hatch at Z −0.157. Moving the trial rail 15 mm outboard and reducing desk depth by 18 mm restored that line without changing steering or visitor radius. An early close comparison showed the lower cover breaking through the chiefs' blanket. The final drape is narrower and follows a higher surface. Inspected support contacts separately from unrelated overlaps. The [regressions](../../tests/forward-quality.test.mjs) check the fabric rows, jambs, berth supports, locker clearances and sampled pipe paths. Intersecting bounds alone cannot distinguish folded cloth, nested parts or intentional mountings. No exhaustive triangle collision or hardware flicker test was performed.

For an additional sweep check, take the greatest horizontal distance from each hinge to any transformed moving vertex. Subtract this radius from the horizontal distance between the hinge and the nearest long curtain's bounding box. The round leaf radius is 0.838 m with at least 0.371 m remaining to the captain’s cloth. The rectangular leaf radius is 0.644 m with 0.181 m remaining to the washroom cloth. These conservative gaps apply in either direction of swing. They test the cloth only.

## Validation and cost

- TypeScript passed. All 86 tests passed, including four new placement tests and the existing trip from control through all five doors. Production and portable builds passed. Vite warned about the main bundle size (786 kB, 221 kB gzip).
- Static fitting batches stayed at 32 for accommodation and 34 for the bow. Their combined triangle count increased from 512,338 to 586,602 (+14.5%). This measures the two builders before shared shell and lighting. Cloth and seams add vertices even when partly hidden.
- The uninterrupted scripted visit went through the offset hatch to X 20.717, returned through both forward openings and continued aft to X −21.643. Checked crouch and stand in both rooms, local lighting, pointer lock and release, tower, bridge, deck, cancelled dive, submerged return inside, both periscope selections and a narrow viewport. No console or page errors on the final run.
- Loaded the portable HTML in an offline Chromium page and exercised orbit, exploration, graphics selection, crouch, help and camera return. This checked self-containment with the file contents injected into the browser. Local file association and hardware graphics were not tested.
- Both the repository viewer and standalone review decoded all 76 images. The standalone version was checked offline.

Chromium with SwiftShader, surface, local eye (8.31, −0.812, 0) towards (12.68, −1, 0), 70° vertical field, 480 × 270 CSS pixels. One warmup then five synchronized draws with pixel readback. Excluded an initial run competing with tests and screenshot capture.

| Preset | 5.1B mean ms | 5.1C mean ms | Change in draw time |
| --- | ---: | ---: | ---: |
| Low | 1461 | 1504 | +2.9% |
| Medium | 1713 | 1820 | +6.2% |
| High | 1856 | 1707 | −8.0% |

Low and Medium took longer. High varied in the opposite direction. These short software measurements cannot establish GPU frame rates or a reliable improvement at High. Profile the increased geometry on a representative laptop before expanding the next room. The control room remains unchanged pending review.
