# Phase 5.1D · Control room

[Compare 12 matched views and the walkthrough](review.html) · [Plan overlay](overlay.html) · [Camera file](views.json)

![Port approach to the control room](after-start.jpg)

## Datum and evidence

The target remains U 570 in August 1941. Keep 67.10 m overall, X forward, Y up and Z starboard. The [German yard sheet A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm) governs the arrangement. The [Taylor plan](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) helps read small outlines and shares the same source. Use the [existing registration](../phase-51/registration.md) on the 4066 × 1792 image, 47.5 pixels per metre from column 1682, row 1507. Allow roughly 5–12 pixels of scan and interpretation error. Keep the offset round throats at X −1.65 and 5.40, the sole at Y −1.96 and the existing pressure sections. A dished division has different stations at its rim and throat.

The [manual](https://www.uboatarchive.net/Manual/Manual.htm) A.II room 4 lists both pumps, periscope drive, helm, diving station, gyro, refrigeration, distiller and trimming equipment. The [British survey](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) compartment table for sketch 17322/13 and sections on drainage, HP air, machinery and gyro provide a second inventory. [US inspection photos](https://www.uboatarchive.net/U-570/U-570Photographs.htm) 17, 19 and 22 show the door surroundings and controller faces. The [Graph photographs](https://www.destinationsjourney.com/historical-military-photographs/hms-graph-type-viic-u-boat/) of the trimming panel, blowing panels and February 1942 chart watch are later comparisons. British additions, operational labels and settings are not inferred from them.

## Component decisions

| Area | Observation and revision | Unresolved |
| --- | --- | --- |
| Port aft | Two machinery symbols near columns 1637 and 1667 suggest X −0.95 and −0.32. Replaced the mirrored generic barrels with separate vertical machines at −0.957 and −0.29, with feet, tapered castings, finned motors and valve connections. | Assignment of each footprint, transverse centres, intake runs, fins and bolt patterns are estimates. |
| Port services | The manual places the evaporator to port. British drainage notes describe the trim line, flow indication, valve cluster and forward box. Reconstructed vessels, dial connections, local branches and a separate forward chest. | Individual pipes and valve counts are illustrative. No complete hydraulic schematic or functional controls. |
| Navigation | Graph shows the writing surface in use. Replaced the solid base with two drawer sets, a knee recess, stowed sheets, books, dividers, parallel rule and lamp support. The manual A.VIII and British gyro section support repeaters. | Table footprint, brackets and the small repeater location are inferred. The chart and card are graphic approximations. |
| Starboard forward | The paired symbols near columns 1862 and 1902 imply X 3.79 and 4.63. The earlier wheel centres were 2.76 and 3.788. New centres 3.393 and 4.284 retain about 0.89 m separation and allow space for the end gauges and door fittings. P19 guides the square hubs, paired vertical indicators, end scale and smaller instruments. | The remaining aft offsets of roughly 0.4 and 0.35 m exceed scan error. Identification of drive versus wheel axes and the exact mounting stations need an installation drawing. |
| Starboard aft | Replaced the duplicate pump and uniform risers with an aft chest, heavy water branches and closer air valve groups, leads and gauges. | Grouping and routing are visual interpretations. Valve identity and wheel finish remain provisional. |
| Centre and ends | Retained optical axes X 1.50 and 3.85, moving scope interfaces, ladder, tower and hatch geometry. Added head cabling, collars, transverse hangers, longitudinal services and end fittings. | The cylindrical drive cover remains simplified. Full gyro internals, refrigeration, bottle count and stowage, concealed wiring and exact end fitting assignments remain unresolved. |

## Movement and inspection

The camera previously inherited every degree of trim, cancelling visible pitch relative to the room. The new interior gaze partially compensates about the transverse axis. Forward and aft looks respond oppositely, and looking abeam shows a bank. A small progress-dependent lead and recovery settles smoothly to zero. Peak compensation at mid-transition is about 7.6° for a deep dive. The local eye, collision pose, optical and outside views, hull motion and stored mouse angles remain unchanged.

Before and after images use 5ab7ce4 and this revision, the local stationary surface frame, normal lamps, 960 × 540, antialiasing, 68° vertical field and the interior layer alone. Entries are X, Z, crouch flag, yaw and pitch in radians. The paired views bypass environment presets. The close inspection caught copper pipes crossing the evaporator gauges and the chart light lacking a support. The revised connections run behind the dials and the arm now returns to the rear board. Dense pipe runs can still obscure faces at oblique angles. These checks do not exclude every hidden contact. No later compartment was rebuilt.

### Test record

All 97 automated tests passed, including compartment pressure bounds, door and ladder routes, unchanged eye position, optical alignment, opposing dive and surface response and return to the original gaze. Production, TypeScript and portable builds passed with Vite's large chunk warning. Offline Chromium exercised the portable page, all three quality presets, orbit, camera switching, crouch and help without console errors.

For a reproducible motion check start in Explore facing forward, request Deep, wait until settled and request Surface. The sampled Chromium run held X −0.07, Z −0.66 and recorded hull angles −0.245 and +0.245 radians at the two midpoints. Compare viewer frames 13–17. The deck drops in the forward view on descent and rises on the return. The final view levels without resetting the visitor. These samples verify direction and recovery, not continuous real-time performance.

The walkthrough also covered both ends, the ladder, bridge, dimming, both optics, pointer capture and a narrow viewport without page or console errors. Both gallery versions decoded the 24 comparison images and ten walkthrough frames.

Chromium SwiftShader, surface, 480 × 270 CSS pixels, 70° vertical field, eye (−0.07, −0.41, −0.66) looking at (3, −0.78, 0.15). One warmup followed by five full scene draws with synchronous pixel readback. Mean milliseconds follow.

| Preset | Before | Revised with overlapping checks | Revised isolated |
| --- | ---: | ---: | ---: |
| Low | 1084 | 2340 | 1579 |
| Medium | 1286 | 2931 | 1799 |
| High | 1264 | 1914 | 1896 |

The isolated run was 40–50% slower across presets. Profile the additional visible fittings and valve geometry on a physical GPU before drawing hardware conclusions. Real-time hardware performance remains untested.
