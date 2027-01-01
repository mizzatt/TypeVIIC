# Phase 5.1F · Enclosed conning tower

[Ten matched views and eighteen walkthrough frames](review.html) · [Elevation overlay](overlay.html) · [Camera file](views.json)

![Fixed-eye station from the landing](after-entry.jpg)

## What fits inside the pressure tower

The target is U 570 in August 1941. Use the [German yard drawing A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm), 10 June 1940, with the [existing registration](../phase-51/registration.md). In elevation, X increases towards the bow, Y upwards, 47.5 pixels per metre, origin about column 1690 and row 670. Allow roughly 0.1–0.25 m uncertainty for scaled readings. The fairwater extends well beyond the enclosed structure.

| Evidence | Decision |
| --- | --- |
| [Type VIIC manual](https://www.uboatarchive.net/Manual/Manual.htm) A.I main dimensions, A.II §4 | Use 2,950 × 1,760 mm outside, 32 mm plating, 575 mm nose and 2,260 mm side radii with tangent transitions. Hold the forward limit at X 3.53. This moves the aft limit from X 0.79 to 0.58 and increases the old outside beam from about 1.70 m. The ellipse is fitted to those constraints. The inner ellipse approximates the plate offset. Maximum inside dimensions are 2.886 × 1.696 m. The visitor boundary stays unchanged. |
| Drawing rows near 526 and 639, tower limits around columns 1721–1863 | Bridge about Y 3.03 m, tower sole about 0.65 m. The manual gives a rise of 2.63 m from the local hull crown at 0.45 m to the existing 3.08 m platform. Use the 30 mm upper steel plate and existing 0.62 m floor. Clear height is 2.43 m before lights, motor and other equipment. The old ceiling used a 45 mm plate set below the bridge. |
| Drawing columns near 1761 and 1809 | Attack axis X 1.50 and hatch X 2.51, both Z 0. Keep the existing 0.62 m model opening diameter through both landings. The drawing constrains the axis better than the exact throat, hinges and rail gauge. The forward search scope remains below in control. |

## Equipment and access

* **Attack station.** [US inspection, Periscopes](https://www.uboatarchive.net/U-570/U-570ONIReport.htm), [photograph 7](https://www.uboatarchive.net/U-570/U-570Photo7.jpg), [detail 8](https://www.uboatarchive.net/U-570/U-570Photo8.jpg) and [British survey, Zeiss Fixed Eyepiece Periscope §3](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) establish the cylindrical housing, fixed eye, seat carried on the casing, pedals, right-hand wheel, overhead drive, starboard winch and bearing scale. The old port eye and separate forward stool could not serve the same observer. The seat now faces aft towards the forward-facing eyecup, with its cushion top about 0.57 m and eye 1.29 m above the floor. These heights, brackets, wire routes, winch cover and train angle are visual estimates. Static display only. Looking through the scope still uses the existing optical camera.
* **Forward face.** [Photo 9](https://www.uboatarchive.net/U-570/U-570Photo9.jpg) shows the central pairs, distinct outboard dial and ladder to the right. The British survey describes steering buttons, repeaters, a depth gauge and a calculating instrument close to the periscope. Show a separate mounted dial, forward controls and compact instrument enclosure on the aft return. The assignment of individual dials, cabinet position, inscriptions, colours and readings is unresolved. Inspection photographs postdate capture. No damage or British additions have been reproduced.
* **Two hatches.** Both use the same axis as the control skirt and bridge opening. The moving covers have hinge knuckles. The starboard upper rails stand off at Z 0.378 m to clear the lower cover and approach Z 0.248 m at the top. Sockets meet the curved wall. On starboard transfers the camera rounds the aft rail before centring in the throat. Port transfers, destinations, climb duration and dive motion are unchanged. The brackets and ladder offsets are reconstructions. The view simulates an eye path without limbs.
* **Light and finish.** Retain the guarded overhead lamp on the port side, add its seat, feed and junction box, and raise its local output. Retain independent dimming. The manual documents electrical lines and illumination, but the exact fixture position and brightness are unresolved. Existing textured painted metal, metal edges, leather, rubber and local occlusion distinguish the fittings. There are no new external assets.

## Inspection record

The comparator uses Chromium and the interior layer at rest with antialiasing, 960 × 540 and 68° vertical field of view, independent of the full scene presets. Each camera row gives X, Z, crouch flag, yaw and pitch in radians. The optional −1 dims the tower. Standing and crouched eyes are 1.562 and 1.078 m above the floor. Baseline is 521c96f. Compare the seat and cheek views against P7–8 and the forward pair against P9. In the walkthrough the normal landing looks closely at the forward panel. Turn aft to see the eyepiece, crouch for the seat and look down for the lower cover.

The first geometry check exposed mounts crossing the nose and starboard shell. Trimmed those supports and checked each equipment vertex against the fitted arcs, allowing 3 mm at seated joints. The lid sweep check samples 37 poses. The transfer check follows both hatches from starboard in both directions. These checks and the sampled views cannot exclude every hidden overlap or certify exact historic fit.

TypeScript, production and portable builds passed with Vite’s size warning for the 799.62 kB JS bundle. All 103 tests passed. Chromium exercised control, both scopes at periscope depth, the tower and bridge, both ends of the boat, dimming, a deep dive and return, resize and pointer capture. The walkthrough reported no console errors. The local and standalone comparison galleries decoded every image.

From the port landing looking aft at the attack station, Chromium SwiftShader at 480 × 270 CSS pixels and 70° field of view averaged the following milliseconds per synchronous draw. Each run warmed up once and timed five draws with pixel readback.

| Scene | Low | Medium | High |
| --- | ---: | ---: | ---: |
| 521c96f | 1550 | 1639 | 1522 |
| Revised | 1592 | 1972 | 2217 |
| Other revised sample | 1941 | 2059 | 1866 |

All three measured slower in the paired runs, especially High. The software renderer shared CPU time with verification work. These measurements do not isolate GPU cost or establish hardware frame rates. Check the tower on the target device.

The revised starboard camera path also completed control to tower to bridge and back in Chromium. The portable HTML opened offline and passed camera, crouch, help and all three preset checks without console errors.
