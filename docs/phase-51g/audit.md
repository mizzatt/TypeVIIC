# Engine room underway · Phase 5.1G

[Six matched pairs, original left and revision right](comparison.jpg) · [Valve gear](valves.jpg) · [Forward station](inlet.jpg)

## What the records support

- The [German yard drawing A 01015 and registered overlay](../phase-51/registration.md) place the two sets alongside the low centre passage in section 24. The existing division centres at frames 16½ and 29 are 7.35 m apart in the model. The registration gives about 5.5 m for the upper machine mass. The six covers span 4.79 m, the casing 5.56 m. ONI II.C.2 gives about 17 ft (5.18 m) overall. The endpoints and inclusion of accessories remain uncertain. Retain the existing beds and end equipment pending an installation drawing.
- [German manual B.I](https://www.uboatarchive.net/Manual/Manual.htm) describes the G.W. twin blocks of three, individual pumps and cam gear. The [British inspection](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) identifies Blohm & Voss sets built under Krupp licence. Its cylinder head description, paragraph 4, records two rocker brackets per head. This specific inspection takes precedence over the American M.A.N. attribution.
- [Photographs 25–29](https://www.uboatarchive.net/U-570/U-570Photographs.htm) show the forward port end, transverse instrument board and close rows of upright fittings from both ends. The new paired levers, guide sleeves, pump bodies and unions replace static rods ending at the casing. The front dial positions follow the existing interpretation of photograph 25. Needle functions, line routes, bracket profile, exposed spring detail, lift and relative timing remain visual estimates. No separate maker’s dimensional sheet was available in the reviewed plans. No new external assets.
- [ONI II.C.1](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) transcribes the station card. Surface uses the highest listed twin-diesel setting, 485 rpm and 17.8 kn. Underwater the selected entries are 220 rpm and 6 kn for Periscope, 295 and 8 for Submerged, 167 and 4.5 for Deep. These are selectable examples in the historical table. Depth alone did not determine speed. The simulation uses the corresponding speeds, with continuous cinematic interpolation. The existing propeller animation remains an apparent rate.

## Inspection

[Views](rooms.json) give hull x, z, crouch flag, yaw and pitch in radians. First-person camera, 68° vertical field, 640 × 360, surface at rest relative to the hull, normal lamps, closed doors, antialiasing and interior layer only. The inlet close-up uses a diagnostic position within the door clearance. The six pairs look aft, forward, across the heads, down at the access panels, along the pumps and towards the forward door. The lower wheel now clears the pump, the handle fits between the rods and the two pipe returns flank the brackets. Small contacts at unions and valve seats are intentional. The narrow aisle and bright copper lines remain more regular than the capture photographs.

In Chromium at 832 × 468, both Shift keys gave 0.630 m in 0.2 seconds compared with 0.328 m walking. Release restored walking. Checked Surface → Periscope → Submerged → Deep → Surface. Both banks moved, stopped when diving, held the last crank position underwater and resumed after surfacing. Checked the surface HUD at 390 × 744. No console or page errors. These are sampled inspections, not an exhaustive collision sweep.

Chromium SwiftShader, surface looking aft from (−8.55, −0.40, 0) at (−13.9, −0.70, 0), 70°, 480 × 270, same scene after four simulated seconds. Two synchronous readbacks after one warm-up frame, mean ms per frame.

| Preset | Before | After | Repeat after |
| --- | ---: | ---: | ---: |
| Low | 1222 | 1339 | 1329 |
| Medium | 1713 | 1668 | 1607 |
| High | 1491 | 2011 | 1675 |

Low and High were slower in both samples. The first revised run shared resources with other checks. Timing is noisy and includes software rasterisation and GPU readback. These samples cannot establish real-device frame rates. Four instanced draws handle the running gear. Verify sustained performance and motion on hardware before acceptance.
