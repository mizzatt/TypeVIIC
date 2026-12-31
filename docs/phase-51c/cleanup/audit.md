# Forward sections · Phase 5.1C cleanup

[16 matched pairs](review.html) · [Camera settings](views.json) · [Drawing overlay, plan 02](../../phase-51b/overlay.html) · [Room 5 registration](../../phase-51b/registration.md)

![Battery switch enclosure beside the offset hatch](after-corner.jpg)

## Port recess and round hatch

On the [German arrangement A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm), the bay aft of the captain’s screen carries the abbreviated battery switch label. The [Taylor drawing](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) clarifies the lettering. It shares the German source. The [German manual](https://www.uboatarchive.net/Manual/Manual.htm) A.II room 5 and [British compartment survey](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) accompanying sketch 17322/13 both identify automatic battery switch No. 2. [Inspection photographs 14–16](https://www.uboatarchive.net/U-570/U-570Photographs.htm) show adjacent accommodation and furniture. They do not resolve the switch front.

The round throat and captain’s screen read near columns 1937 and 1988 on the 4066 px plan. At 47.5 px/m from column 1682 these give X 5.37 and 6.44 m with roughly 0.10–0.25 m reading uncertainty. Allowing for the dished wall leaves about 0.63 m from the strap to the screen in the model. The closed case occupies X 5.792–6.408 and Z −1.526 to −0.914 m, shown in teal on the overlay. Its dimensions, twin leaves, plinth, pulls and finish are reconstruction choices. Seek a German installation elevation before adding visible controls or labels.

Views 1–6 show the former empty floor, the post disappearing through the dish and the off-centre tread. The revised tread follows Z −0.32 and clears the wireless return. The return is shallower and the straight posts on this face are gone. The existing door, hinge, control room and visitor route remain in place.

## Washroom and bow

- **Views 7–9.** The plan labels the port washroom opposite the provisions bay. The manual supports a pump toilet and hand pump. The pedestal formerly showed through the bowl and a shelf cut into the basin. The pedestal now ends under the ceramic foot. The smaller double-walled basin sits clear of the jamb with the waste below and the drain visible. The conflicting upright behind the pump is gone. Exact fixture types as installed, elevations and plumbing runs still need a sanitary installation sheet.
- **Views 10–11.** The [U 570 interrogation](https://www.uboatarchive.net/U-570/U-570INT.htm) supports a patrol load of provisions. The [U 93 account](https://www.uboatarchive.net/U-93A/U-93INT.htm) is comparative evidence for potatoes. The former columns of spheres now read as oblong produce nested under timber battens on sacking. Contents, crate locations, packing pattern and lashings are inferred.
- **Views 12–16.** [Frame 70 and inspection photo 10](../../phase-51a/audit.md) constrain berth and overhead clearances. The blanket now turns outside the rail, with shallower creases under kit and a curved hem. Folded layers and pillows sit on the mattress. Individual folds and bag positions are illustrative. Cloth is static with a thin edge, and contact between soft items is approximate.

## Verification

The baseline is 750355e. Each row in views.json gives X, Z, crouch flag, yaw and pitch in radians and an optional door index opened to −90°. Both sets use the first-person camera, default interior lamps, surface trim, stationary local frame, 68° vertical field, 960 × 540, antialiasing and interior layer only. This isolated pass bypasses the environment presets. The views check the reported intersections from sampled visitor positions. They cannot exclude every contact or establish historical completeness.

**Surface performance in Chromium SwiftShader.** Full scene at (8.31, −0.812, 0) towards (12.68, −1, 0), 70° vertical field, 480 × 270 CSS pixels, one warmup and five synchronous draws with pixel readback per preset. Mean milliseconds per draw follow. The first revised run overlapped other checks on startup, so a separate run is included.

| Preset | Before | Revised | Revised repeat |
| --- | ---: | ---: | ---: |
| Low | 1075 | 1140 | 1177 |
| Medium | 1403 | 1452 | 1524 |
| High | 1479 | 1412 | 1447 |

Low and Medium took about 6–10% and 4–9% longer respectively. High was about 2–5% faster. These short software-rendered samples warrant a hardware check. They do not predict interactive GPU performance.

All 91 tests passed, including four new geometry checks. TypeScript, production and portable builds passed with the Vite chunk size warning. Chromium decoded all 32 comparison images and nine additional walkthrough frames in both gallery versions. The scripted application walkthrough sampled movement through both forward doors in both directions, crouching, lights, pointer lock, bridge access, dive confirmation, both periscopes and a narrow viewport. The portable page ran offline with orbit, all presets, crouch, help and camera switching. Neither run logged page or console errors. Owner review is pending.
