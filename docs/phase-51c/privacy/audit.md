# Room 5 · Curtains and sanitary fittings

The [individual bunk curtain revision](bunks.md) supersedes the shared curtains shown in this earlier review.

[20 matched pairs and nine application views](review.html) · [Camera positions](views.json) · [Registered plan and section](../../phase-51b/registration.md) · [Overlay](../../phase-51b/overlay.html)

![The gathered WC curtain, pump and wall control](after-wc.jpg)

## Evidence and interpretation

The [yard arrangement A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm) and [Taylor translation](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) establish the staggered bays, port transoms and final washroom opposite the provision store. The original plan puts the port partitions near columns 1988, 2083, 2184 and 2274. Retain the registered X stations 6.45, 8.44, 10.57 and 12.47 m. Section 55 limits the rail height under the sloping boards. Keep the existing 0.73 m washroom bay ending at X 13.20.

[September 1941 US inspection photographs 14–16](https://www.uboatarchive.net/U-570/U-570Photographs.htm) show the chiefs’ upper guard and dark hanging material at an end locker, the wardroom transom and the captain’s writing place. Photo 14 is the closest guide to the appearance of gathered fabric. Its purpose is uncertain. The pictures do not establish a complete pattern of curtains or show the WC closure. This pass follows the owner’s requested hanging lengths and supersedes the [earlier removal](../lighting/audit.md). The fabrics, positions of the gatherings, ring counts, rail sizes and colours are visual estimates. No later British fit was used.

The [German manual](https://www.uboatarchive.net/Manual/Manual.htm), Auxiliary Machinery for Propulsion, 1(l), W.C. installation, identifies the forward pump, a reciprocating air-driven piston, manual changeover cock and hand operation. It lists a Triton, Belco Hamburg pump toilet weighing 86.5 kg. This is the weight of the pump toilet assembly. It gives no scale for the visible control. No matching installation elevation or close U 570 photograph was available for the selector or pipe route.

## Fit check

- **Captain, views 1–4.** The previous opening was bare. A single stack now hangs at the aft screen beside the coat. Its rod is at Y −0.229 m. The hem averages 35 mm above the sole. The desk, stool, ledgers and light remain in place.
- **Wardroom and chiefs, views 5–12.** The port curtain gathers clear of the mess table. On the opposite side and at the two chiefs’ pairs the fabric drops past the upper guard to the bottom edge of the lower bunk fascia at Y −1.599 m. The rings sit above the hanging edge. The short cloths over the mattresses are still bedding.
- **WC, views 13–18.** Four pleats hang at the aft jamb below the lintel. The uneven hem leaves roughly 6–20 mm over the raised sill. The fabric clears the basin and stays opposite the selector. Replaced the large projecting crank with a short grip and a flanged body on a 183 × 136 mm plate. The old grip projected about 390 mm from the division and the new assembly about 177 mm. A small pipe behind the hand lever connects to the pump beside the pan. The selector and cylinder are static.
- **Passage, views 19–20.** Only the gathered widths have collision blocks. A test measures the maximum radius and height of the actual forward door, including handles, and checks the WC fittings against its sweep. The visitor can inspect the tight WC from the doorway. The fixtures and fabric do not move or provide a usable lavatory.

## Comparison method

Baseline bbdba94. Each camera entry gives X, Z, crouch flag, yaw and pitch in radians, with the optional door index open to −90°. Both sets use the same first-person camera, stationary local interior, surface trim, normal lamps, 68° vertical field, antialiasing and 960 × 540 viewport. Isolated views omit environment rendering and bypass quality presets. The application walkthrough uses sampled frames with the HUD. The closely gathered folds can show narrow bright lines at oblique angles. The cloth has no simulated motion and the visual checks cover sampled positions only.

All 94 tests passed, including curtain bounds, berth level, handle separation and door clearance checks. A previous mattress test counted every vertex with the ticking finish. The captain’s fabric also uses ticking, so the test now identifies the six mattresses from their geometry before batching. TypeScript and the production and portable builds passed with the existing Vite chunk size warning. Chromium decoded all 49 images in each version of the gallery. The scripted visitor crossed both doors in both directions, changed posture, used the bridge and both scopes and returned aft. Offline checks covered all three presets, camera switching, help and crouching. Both runs ended without browser errors.

### Rendering time

Chromium SwiftShader at the surface, 480 × 270 CSS pixels, 70° vertical field from (8.31, −0.812, 0) towards (12.68, −1, 0). Each entry averages five full scene draws with pixel readback after one warmup. Units are milliseconds per draw. The first revised run overlapped the automated suite. The repeat ran after the walkthrough and offline checks. To check for host variation, a final run restored the previous WC assembly and omitted curtains in the browser, with presets in reverse order.

| Preset | Before | Revised | Revised repeat | Previous geometry retest |
| --- | ---: | ---: | ---: | ---: |
| Low | 1415 | 3958 | 2132 | 2077 |
| Medium | 2029 | 2842 | 2866 | 2567 |
| High | 2042 | 3879 | 4042 | 2368 |

Comparing the last two columns gives roughly 3%, 12% and 71% longer draws respectively. The baseline also varied appreciably. High was slower in both revised runs and needs a physical GPU check. These short software runs cannot isolate the cost of the new folds or predict interactive frame rates.
