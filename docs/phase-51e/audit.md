# Phase 5.1E · Galley and petty officers’ mess

[Ten matched views and application walkthrough](review.html) · [Plan overlay](overlay.html) · [Camera positions](views.json)

![Aft along the berths](after-aft.jpg)

## Room III on the German drawing

The target is U 570 on patrol in August 1941. Use [German yard plan A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm), dated 10 June 1940, and the [existing registration](../phase-51/registration.md). The [Taylor translation](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) helps distinguish W.C., food stores and fuel bunkers but repeats the same drawing. The [German manual](https://www.uboatarchive.net/Manual/Manual.htm) A.II assigns the space above battery room 1 between pressure frames 29 and 39. Keep the existing 67.10 m baseline, X forward, Y up, positive Z starboard.

| Reading | Reconstruction and discrepancy |
| --- | --- |
| Ten spaces at 610 mm | X −7.75 to −1.65, 6.10 m between frame stations. The curved control bulkhead reduces useful length. |
| Elevation floor around row 763 and berth lines around 742 and 709 | At 47.5 px/m and row 670 datum the sole is about −1.96 m. Retained that flat. Berth boards at 0.38 and 1.11 m above it approximate the lower edges of the rail symbols. |
| Plan columns about 1386, 1477 and 1566 | X about −6.23, −4.32 and −2.44. Model −5.92, −4.135 and −2.35. The aft return is about 0.31 m forward of the reading to clear the existing sink and threshold. Each 1.785 m bay is shorter than the roughly 1.9 m drawing interval. Revisit with a dimensioned berth sheet. |
| Plan rows about 1449–1477 and 1522–1551 | The passage between symbols scales to 0.95 m. The local midpoint is about 7 pixels off the common centre. Centre the banks on the hull with inner faces at ±0.51 m and backs at ±1.15 m. The sector beyond includes fuel tank volume. |
| Küche at the aft end, two circles to port and small rectangle near mess | Range aft and basin forward. The plate pattern and equipment fronts are reconstructed. The general plan cannot resolve all three elements. The counter and sanitary frontage project into the working space. |

Scaled dimensions have about 0.1–0.25 m local uncertainty. No individual installation sheets for these cabinets, berth fastenings, cooking range or lights were available in the reviewed material.

## Equipment and patrol state

* **Berths.** [US inspection](https://www.uboatarchive.net/U-570/U-570ONIReport.htm), accommodations and sheathing, lists eight petty officers’ bunks. [Photos 23 and 24](https://www.uboatarchive.net/U-570/U-570Photographs.htm) look forward and aft respectively. The old twelve places have become two tiers in two bays on each side. Open bright guards, angled supports and overhead storage follow the photos. No clear individual curtains are identifiable here. Leave the bunks open pending better evidence. The plan suggests mess tables. Folded boards under the upper bunks are a passage-clear interpretation, with uncertain retention and hinge arrangement.
* **Cooking and water.** [British survey](https://www.uboatarchive.net/U-570/U-570BritishReport.htm), Galley T.B. 2449/40, specifies two 11½-inch plates, one 8-inch and a very small oven. Use 292.1 and 203.2 mm diameters. Manual Hot Plates adds a 10 L boiler. Do not treat its alternative 40 L connection as installed. The water sections describe a hand pump, a seawater supply and wash sink. Retain the split metal basin, boiler and cookware. Add a separate pump, supported shelf and backed range. The knobs, pot rail, pipe paths and finish are visual estimates.
* **Sanitary arrangements.** A 01015 puts Abort forward in the outboard starboard galley strip opposite Proviant. British compartment table 17322/13 includes cold cupboards and W.C. The salvage narrative §10 describes a crew W.C. used as a food locker without identifying it by frame. Keep a closed door, shifted forward, with a cold cupboard and secured provisions aft. Only the frontage is modelled. The passage-facing access, internal connections, cupboard depths and which W.C. was converted remain unresolved. The forward head is unchanged.
* **Lighting and crew kit.** P23–24 support guarded overhead lighting near the passage. Three existing light sources move to X −6.54, −4.72 and −2.89 m between frames, with a 0.12 m port bias at the stove. Exact wiring, lamp count and output remain estimates. Existing worn finishes, contrasting bedding, books, spare clothes, a strapped bag, potatoes and tins suggest occupation. The salvage account documents stores, clothes and bedding in disarray after capture. Their normal packing and colours here are illustrative. No external assets were added.

## Inspection

Use the comparison slider to inspect the rails against P23–24 and compare the service faces with the plan overlay. The matched images use the interior layer in Chromium at 960 × 540, with the same visitor poses before and after. The walkthrough uses the application with sampled frames. Furniture bounds cover the shell, passage and door limits. Separate checks compare rail and mattress bounds and the three hotplates. They cannot exclude every small intersection at joints. The closed sanitary space, outboard stores, switchgear and concealed equipment are not independently explorable.

All 100 tests, TypeScript, Vite and portable build passed. Vite warned about the 794.50 kB minified JS chunk. Chromium reached the forward end and returned through the mess to X −21.64 m, stood and crouched between berths, tested diving and surfacing, lighting, tower transfer and resizing. No console errors appeared there or in the offline portable preset and camera check. Both galleries decoded all images.

SwiftShader at 480 × 270 CSS pixels, looking forward from X −6.94 m, one warmup and five synchronous frames per preset, averaged 1,018 / 1,341 / 1,304 ms before and 1,111 / 1,347 / 1,344 ms after on Low / Medium / High. An overlapping run during other tests took 1,936 / 2,191 / 1,963 ms. Software readback is slow and variable. Hardware frame rates remain unverified.

### Frame 39 clearance

[Matched views, original on the left and revised on the right](frame39.jpg). From top to bottom these show the valve mounts, overhead runs, open hatch looking forward, tread and open hatch looking aft. The first is an inspection camera outside the walking limits. The remaining views use visitor positions. A separate Chromium walk opened the hatch from control, crossed into the mess and returned crouched.

The mess ducts and cable housings now end at the hull strap. The curved wall no longer cuts through straight jamb posts. The tread follows the offset opening. Shorter valve bosses and a shallower instrument box keep the controls in place without exposing their backs in the mess. These are visual fits to the existing curved plate. The reference material above does not establish those mounting depths. The hatch bore, animation and walking limits are unchanged.
