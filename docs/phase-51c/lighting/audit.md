# Phase 5.1C · Accommodation lights and hanging fabric

[18 matched views](review.html) · [Camera positions](views.json) · [Room 5 registration](../../phase-51b/registration.md)

![Revised light above the captain’s ledge](after-desk.jpg)

## What changed after review

The [German yard plan A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm) locates the captain's bay, mess, wireless and listening rooms, senior crew berths, washroom and store. Section 55 constrains the space available under the sloping sides. The plan does not resolve textile closures or an installation schedule for the lights.

- **Captain and washroom, views 1–3 and 6–8.** [US photograph 16](https://www.uboatarchive.net/U-570/U-570Photographs.htm) supports the writing place, posted sheet and cupboard faces. It does not establish the previous paired drapes. The washroom label establishes use, without specifying how the entrance closed. Removed the three conjectural panels, rails, rings, brackets and their collision footprints. The pump now has its own obstruction. The open rendering leaves the historical closure unresolved.
- **Senior crew, views 4–5.** In photo 14 a dark piece of material hangs near an end locker. It does not establish matching pleated panels in the middle of the two bays. Removed both and their separate rods. The guards, mattresses, loose bedding and captain's coat remain. Seek a dated view of the particular opening and attachment before modelling a curtain there.
- **Local lighting, views 1, 10–14 and 18.** Photos 14–16 show the restricted overhead and furniture faces. The old bars hung down from rods at a fixed height. The captain’s one stood in front of the cupboard. Four smaller glass fittings now follow the actual board slope, with a cast base and retaining collar. Their axes point down and slightly inboard over the writing and working surfaces. The upper berth and the forward doorway no longer have individual pendants.
- **Passage, views 9 and 15–17.** The four main lights sit between pressure frames and between the ventilation runs. The last one lights the end bays. Its guard has about 1.76 m above the nominal sole, compared with a 1.727 m visitor. This remains a tight spot. The end bays are less brightly lit than in the earlier pass.

## Evidence and limits

The [German manual B.IX, Boat lighting, pp. 185–186](https://www.uboatarchive.net/Manual/Manual.htm) describes divided supplies and two **night** lights in the officers’ and chief petty officers’ room. That count cannot establish the number or position of normal lamps. The [US inspection II.H](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) describes rigid screw sockets with protected glass domes. The [British report, Lighting and Heating §§4–7, 10](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) describes well glass, watertight fittings, portable lamps and a battery supply. The US and British descriptions of emergency lighting differ. Room dimming remains a visual control.

These are **model coordinates in metres**, chosen to clear the structure and furniture. None is a surveyed mounting point. Fixture shape, size, count and light distribution are estimates. The two reports support the general covered construction. No later refit, new fabric treatment or alternative privacy door has been inferred.

| Fitting | Previous X, Z | Revised X, Z |
| --- | --- | --- |
| Captain | 7.963, −0.685 | 8.026, −0.811 |
| Wireless | 6.510, +0.749 | 6.470, +0.879 |
| Listening | 7.928, +0.749 | 7.930, +0.879 |
| Table | 9.598, −0.816 | 9.520, −0.849 |
| Port upper berth, end passage | 11.560, −0.874 and 12.801, +0.030 | Removed |
| Centreline, Z 0 | 6.52, 8.11, 9.96, 11.81 | 6.39, 8.18, 9.97, 12.35 |

## Checks

The reference is 4891239. Four close angles were captured before editing. Fourteen came from the same revision's previous review. All 18 were repeated with the stationary local interior and first-person camera at 960 × 540, vertical field 68°, antialiasing on. The camera file records X, Z, crouch flag, yaw and pitch in radians, then an optional open door index or −1 for dimming. Both versions of the viewer decoded all 36 images. The glass is an emissive approximation and small areas can still look very bright. The five-light limit still applies.

All 87 tests passed. TypeScript, production and portable builds passed with the Vite bundle size warning. The new checks cover the lining contact, lens clearance, removal of hanging panels and collision changes. In Chromium the scripted visitor traversed the accommodation in both directions through the bow door and round hatch. Checked standing and crouching, dimming, pointer capture, level changes, both scope selections and a narrow viewport. The standalone HTML was loaded into an offline page and exercised with all three presets, help, crouch and camera switching. Both runs ended without page or console errors.

**Software rendering.** Chromium SwiftShader, surface, at (8.31, −0.812, 0) looking towards (12.68, −1, 0), 70° field, 480 × 270 CSS pixels. One warmup then five draws with pixel readback on each revision. Mean time in ms from the first run followed.

| Preset | 4891239 | Revised |
| --- | ---: | ---: |
| Low | 1329 | 1118 |
| Medium | 1740 | 1424 |
| High | 1520 | 1790 |

A High-only repeat in reverse order took 1931 ms revised and 1778 ms before. High was slower in both samples (+17.7% and +8.6%). The result warrants a hardware check. These short virtual CPU measurements have appreciable variation and do not establish the effect on a browser using a physical GPU.
