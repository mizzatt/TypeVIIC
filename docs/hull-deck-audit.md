# Phase 3.7 · Hull and deck of U 570

**Phase 3.8 correction** · Read the [underway review](underway.md) before using the fitting positions below. The crosswise wheel belongs under the foredeck. The former windlass panel is the likely port bollard bed. The sea scene now has a low capstan seat, revised end pairs, covered fittings, narrower after timber run, lower forward eye and tripods farther forward. See the [54 current lids](phase-38/covers.csv), [six pairs](phase-38/bitts.csv) and [matched views](underway.md#matched-inspection-views). The 55-item register and images below document the previous build. Phase 3.8 adds interpolated bow rows while keeping all original control points.

**Target** · August 1941, German service. The comparison starts at merged Phase 3.6 (`c03a1f5`). The drawings and inspection reports support a fuller forefoot, a local widening of the gun deck, a wider keel, asymmetric flooding openings, two distinct buoy stations and six pairs of housed bitts. The reconstruction remains provisional, especially below water and at small closures. The tower, animation, visitor controls and interior scope are unchanged.

[Open the comparison viewer](phase-37/review.html) from a checkout or download the source archive and open the HTML alongside its images. Drag the divider on any of the 23 cameras. The first three include switchable guides. GitHub readers can use the [image pairs](#matched-camera-register) below.

| Phase 3.6 | Phase 3.7 |
| --- | --- |
| ![Old deck](phase-37/before-overhead.jpg) | ![Revised deck](phase-37/after-overhead.jpg) |
| ![Former gun deck](phase-37/before-foredeck.jpg) | ![Revised gun deck](phase-37/after-foredeck.jpg) |

## Evidence and dates

| Key | Source | Weight and limits |
| --- | --- | --- |
| G | [German general arrangement, ONI enclosure A](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm) and [archive index](https://www.uboatarchive.net/U-570/U-570GeneralPlan.htm) | The captured sheet has fold and contrast losses. Check the profile, overhead arrangement and six pressure frames against the redraw. It covers a group of boats. A depicted option can be absent in August. |
| D | [David W. Taylor Model Basin redraw and translation](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | 1942 reproduction of the general plan. Used for scaling and identifying compartments below covers. The original and redraw stem from the same design. |
| C | [Capture sequence](https://www.uboatarchive.net/U-570/U-570CapturePhotos.htm), especially [158](https://www.uboatarchive.net/U-570/U-570_158.jpg), also 142, 149 and 163 | The archive dates the sequence 28 August. Best temporal match. Broken water obscures the lower sheer and waterline. Do not scale immersed features from wake foam. |
| P1–3 | [September inspection photographs](https://www.uboatarchive.net/U-570/U-570Photographs.htm), [1 looking aft](https://www.uboatarchive.net/U-570/U-570Photo1.htm), [2 forward](https://www.uboatarchive.net/U-570/U-570Photo2.htm), [3 aft](https://www.uboatarchive.net/U-570/U-570Photo3.htm) | Direct evidence of individual slotted lids, buoy, welded shoulder and lines. Inspection party, open covers, alongside gear and boarding equipment are excluded from running trim. |
| R | [US Navy, 28 September 1941](https://www.uboatarchive.net/U-570/U-570ONIReport.htm), II.B.1–6 and 16 | The September party distinguishes provisions in the plans from fittings observed in Iceland. The boat had already been salvaged. |
| B | [Admiralty technical report](https://www.uboatarchive.net/U-570/U-570BritishReport.htm), General remarks, Berthing Facilities, Anchor and Cable, Hull, dimensions and Container Stowages | Direct inspection, measurements and later British experience with Graph. Use original structure, omit British identifiers, equipment changes and temporary towing arrangements. |
| W1 | [Martindale, The Wolf Pack, second edition](https://www.uboatarchive.net/Modeling/the_wolf_pack_compr.pdf), printed pp. 38–42, 52–66, plus Wink Grisé pp. 150–160 | The comparative photo tables identify some U 570 features. Grisé's account concerns another boat. Only historical observations in it inform tentative details, including wells, plates and non-slip surfaces. A kit or aftermarket part does not establish a dimension. |
| W2 | [The Wolf Pack II](https://www.uboatarchive.net/Modeling/the_wolf_pack_2.pdf), pp. 78–95, 133 and U 570 row p. 140 | Class draught marks, slotted deck dimensions and SD listing for U 570. No shipyard decking bill is known here. |
| W3 | [The Wolf Pack III](https://www.uboatarchive.net/Modeling/the_wolf_pack_3.pdf#page=164), pp. 164–167 | Updated photo-based classification of the port and starboard banks, including the respective U 570 entries. The profile diagrams resolve the counting convention. No later raft containers imported. |

See also the [previous audit](exterior-audit.md) for the tower and for the distinction between surrender, inspection and British trial photographs. No third-party scans or models are distributed.

## Scale, offsets and cross sections

**Design controls.** Retain 67.10 × 6.20 m, draught 4.74 m. B gives 220 ft 1¾ in, 20 ft 2¼ in and 15 ft 7½ in respectively (67.100, 6.153 and 4.763 m rounded). R gives 220 ft ± ½ ft. The small beam and draught differences remain open. Load, endpoints and treatment of plating would need to be reconciled before changing the owner's baseline. B reports more than one surface displacement. No photo fixes the patrol waterline to this precision.

**Registration.** X increases forward from mid-length, Z to starboard, Y upwards from calm water. One unit is one metre. On D (6,238 × 2,750), take elevation columns about 350 and 4,950. Use X ≈ (column − 2650) × 67.10 / 4600. The keel baseline near row 1379 gives nominal water near 1054 after subtracting 4.74 × 68.56 pixels. Count Y upwards from there. For the horizontal plan, re-centre on column 2639 and row 1697, using about 68.9 px/m along X and 69 px/m across. Follow the inner deck edge separately from the casing, saddles and plane tips. Top of plan is port. A few pixels, scan slope and ambiguous outlines matter. These are manual readings from reproductions.

Frame positions use approximately 0.60 m pitch (R II.B.2 gives 23½ in) with frame zero near X −25.5. Check the six section drawings against the projected stations and the 4.70 m central pressure diameter. The [outline file](phase-37/outline.json) contains rounded, visually interpolated guides, including obscured regions. The coloured lines connect samples, with no attempt to infer hidden lines to millimetre precision. Neither the guides nor the tests are independent yard measurements.

![Six transverse comparisons, midship and end sections](phase-37/sections.png)

Section curves are intersections with the meshes of the main body, keel and tanks, simplified at the top to show deck width and casing height. Internal overlaps are visible. Dots mark estimated deck corners, body bottom, keel and lateral or crown extents. The coordinate along a tangent is illustrative. The sections do not include small fittings or appendages.

| Station | Phase 3.6 | Drawing reading | Phase 3.7 interpretation |
| --- | --- | --- | --- |
| Frame 6, X −21.9 | Half-beam 1.46 | About 1.70 | About 1.69. The stern structure blends into a rising round body. |
| Frame 14, −17.1 | Lower edge −3.67 | Near −4.3 including lower extension | About −4.14. Start of the full keel remains uncertain. |
| Frame 24, −11.1 | Half deck 1.45 | About 1.22 | About 1.23. Flatter, broader tank crown nearer the pressure body. |
| Frame 41/42, −0.6 | Half deck 1.65 | About 1.60 | About 1.53. Keep the 2.63 m bridge separation from the manual. |
| Frame 55, +7.5 | Half deck 1.60 | About 1.91 | About 1.93. The deck opens out locally beside the 8.8 cm display. |
| Frame 70, +16.5 | Half deck 1.17 | About 1.00 | About 1.02. The short tank return has merged with the body. |

### Comparison with the sampled guides

For each of the [33 stations](phase-37/residuals.csv), subtract the guide value from the station interpolation in each build. The mean absolute differences below weight each sampled station equally. The guides also informed the new station values, so these numbers describe fit to the chosen reconstruction. They cannot establish the error on the historical boat. The precision of the recorded differences is computational only.

| Quantity | Phase 3.6 mean | Phase 3.7 mean | Largest remaining difference |
| --- | ---: | ---: | --- |
| Deck height | 5.5 cm | 1.0 cm | 14 cm at the stem tip |
| Lower outline | 17.5 cm | 4.8 cm | 24 cm near −22 m |
| Overall half-breadth | 9.2 cm | 1.4 cm | 5 cm near −28 m |
| Deck half-breadth | 11.6 cm | 1.0 cm | 3 cm near +11 m |

### Exterior findings

| Component | Evidence and earlier discrepancy | Correction and remaining uncertainty |
| --- | --- | --- |
| Bow, stem and forefoot | G/D elevation and plan. Phase 2 rounded up early below the anchor and carried the deck nearly to the maximum body breadth. | The underside at +26 falls from −2.72 to −3.20 m. Deck half-width there falls from 0.96 to 0.71 m. More stations describe the raked face and curved upper lip. The exact stem radius, lower recesses and plating offsets remain unresolved. |
| Counter and run aft | G/D, frames 6 and 14. The old after end had little breadth beneath the deck and a shallow counter. | A rounded return and separate vertical radius carry the shell aft. At −24 and −22 the underside remains about 0.23–0.24 m below the guide where the fairing, shaft lines and body overlap in elevation. A lines plan is still needed. |
| Sheer and freeboard | D, P1–3, C. A nearly uniform deck narrowed too gradually beyond the gun. | Y is about +0.58 at −31, +1.18 amidships and +1.61 near +31. These are calm datum heights. The foam now samples the cross sections at the changing immersion. This is a visual contact estimate, with no change to motion timing or hydrodynamic claims. |
| Saddles | G/D frames 24, 41/42, 55, P3 and R II.B.2. The narrow pointed lobes had little overlap near their ends. | Maximum beam at midships, about 32.5 m between buried end stations. Lower rolled shoulders merge below the opening band. Five small plate faces per side follow W1 pp. 154–155 observations of the 55x boats. Their exact stations and even their function as inspection or vent covers are unconfirmed. |
| Keel | B Hull §4 gives 1.8 ft high and 3.6 ft wide. Former nominal width 0.76 m. | Maximum width 1.098 m. The model shows about 0.44 m below the central bare skin, with the upper lip bedded into the body. The report's nominal depth is 0.549 m. The outer skin allowance and overlap account for part of the difference. Taper spans X −20 to +19. The spur is separate. |
| Rudders, guards and planes | R II.B.6, B remarks §6, D. The two planes previously used nearly the same planform and the forward ones sat at −1.37 m. | Distinct short thick aft planes, low non-retracting forward planes near −2.84 m, shaped guards, closer twin rudders, lower bearings and deeper V-shaped spur. Preserve the two shaft axes and supports. Supports remain simplified struts. Foil sections and guard castings need detailed sheets. |
| Steel and grilles | R II.B.2 identifies riveted superstructure sides, B Hull §1 emphasises welding with exceptions, P3 identifies welded ballast plating. | Use restrained side-sheet rivet relief at the approximate frame rhythm, separate engine cover fasteners and subtle weld relief on the hull. Pitch along the joint and weld runs are illustrative. No generic square grille over the exhaust. Leave unlocated gratings, underwater intake screens and bow equipment openings unresolved. |
| Paint and draught | W1 pp. 38–42, W2 draught article, C and P. Monochrome views cannot determine the exact paints. | Darkened treated timber, existing illustrative grey and dark hull transition. No confirmed registration of all three draught scales, horseshoe, hull numbers or specific colours. Leave markings off. No Graph paint or ensign. |

## Timber, steel ends and closures

W2 p. 133 gives 75 mm plank width, 25 mm slot width and 75 mm spacer length. These are class dimensions. The U 570 listing on p. 140 and photographs P1–3 support the arrangement. The previous shader suggested slots at a uniform 127 mm pitch. The new 100 mm pitch has real air gaps through the timber layer, with spacers and a dark backing approximately 116 mm below the top. Board thickness 33 mm, cross-tie intervals of roughly 0.34–0.60 m, and the metal margin are model choices. The wood is open on the underside. Lengths vary around the striped runs and display mounting. Raised covers interrupt the pattern locally.

The end plates run outside X −26.94 and +26.08. D shows changes in the surface treatment but does not dimension the wood-to-metal joints. W1 pp. 158–159 describes round non-slip tread. A low relief pattern represents it. The precise division of grip strips, removable gratings and wood remains open. P1's lifted panels are modelled closed. Small hinges, catches and fasteners are simplified. No lifting or equipment operation is simulated.

### Complete inventory of modelled main-deck closures

The [55-item schedule](phase-37/closures.csv) gives each ID, centre and footprint, including small unresolved plates. [The TypeScript register](../src/config/deckLayout.ts) owns these values. They measure the reconstruction. Each visible outline in the plan has to be interpreted alongside the elevation because equipment below deck is also drawn. The inventory covers the model and cannot certify that all historical closures have been identified. The existing upper bridge hatch belongs to the [separate access review](bridge-access.md).

| IDs | Interpretation, correction and source | Confidence |
| --- | --- | --- |
| steering, after-service | Small after end and after casing closures. D shows symbols over steering and aft spaces. | Low for purpose. |
| after-store-1…6, forward-store-1…4 | Long segmented external stowage lids replace generic circular forms. D plan and elevation, R II.B.5, B Container Stowages §57 and P1. | Strong for the runs, tentative for panel divisions, hardware and exact hinge sides. |
| after-loading, forward-loading | Covers over loading access, near −14.47 and +12.72 m. D labels both. The forward one sits off centre to starboard. | Moderate. The shapes beneath the outer lids and future clearance are unresolved. |
| engine-cover, engine-escape, battery-escape | Service plate and escape approaches near −12.19, −11.26 and −6.56. B General remarks §12 and Hull §1, R II.B.16 and D. | Strong for existence of escape hatches, lower for the correspondence between outer panels and the pressure closures. No bore through the pressure body. |
| after-buoy, forward-buoy | D, P2 and R II.B.16. Aft centreline near −3.95, forward to port at +11.06. The earlier duplicate transverse offset was wrong. | Strong for count and side. Lip and strap profiles are inferred from P2. |
| after-box-p/s, forward-box-p/s | B Berthing Facilities specifies free-flooding rope and wire boxes. D shows lateral rectangles. Seven lid segments represent candidate groups, split unevenly forward. | Low for individual box assignments. No assumption of one box per bollard pair. |
| boat-space-1…4 | Port run above the space marked for a boat in D. R II.B.3 records no boat at inspection. | Retain only surface panels. No boat inferred at capture. |
| salvage, windlass, chain | Small service surfaces by the tower foot and windlass. R II.B.16 identifies a salvage connection housing ahead of the fairwater. D shows the cable run. | Low for the attribution of individual lids. |
| small-1…22 | Remaining selected rectangular marks on D, mapped independently on both sides. | Unclassified panels. Do not treat a small square symbol as a crew entrance. |

## Mooring and anchor evidence

- **Bitts.** The old loop raised eight individual posts at four mirrored stations. B Berthing Facilities names six pairs and describes one at each end plus one per side near each third. R II.B.3 confirms hollow welded housing bitts and deck cleats. W1 p. 160 discusses seven pairs for a different modelling subject. The boat-specific account governs here. D supplies candidate footprints. Neither it nor the photographs resolve every top in running trim. The model shows two low heads per pair at the [six scheduled positions](phase-37/bitts.csv). The aftermost pair lacks the broad bed. Pairs at X −11.54 and +12.37 sit outboard of the loading route. Housed trim is a reconstruction from the disappearing design. The exact position of each head and its extension at capture remain open.
- **Leads and towing.** D and W1 p. 160 inform one closed fairlead near each end, two abreast near the bow, and four low T-shaped returns by the rails. R confirms cleats. Treat the cross sections and T shapes as comparative. A precise independent towing eye or permanent towing bridle could not be located from the capture tow. No extra tow rig is fitted.
- **Capstan and windlass.** R II.B.3 and B confirm the equipment. The overhead plan separates the round, offset forward fitting from the crosswise windlass area. The former single post at +25 is replaced by a shaped head near +21.79, port, and a low crosswise exterior near +25.37. The head attribution, deployment height, prongs and casing details need a sharp close photograph. No internal mechanisms.
- **Anchor.** B Anchor and Cable and R II.B.3 agree on a single anchor. D locates the forward cable machinery. A shallow starboard pocket near +29.84 with a lip, inclined shank and shaped head replaces a disc and rods. W1 p. 152 provides comparative well morphology. The starboard location, shape, precise station and fluke proportions have weaker support than the count. The entire historical recess has not been surveyed.
- **Clearing lines.** R II.B.3 and 16 take priority over G/D. No net cutters, even though mounting provisions remained. P1–3, C and W1 p. 160 inform the lines, single shoe with an eye forward and early three-leg supports aft. Retain the six existing insulator strings. Terminal hardware remains inferred.

## Flooding openings

The previous single repeated bank on each side did not account for yard differences. The side skin now has cut apertures, visible returns and dark inner faces. They are not passages into the pressure body. The table separates observed count from estimated station and size.

| Zone | Port | Starboard | Evidence and uncertainty |
| --- | --- | --- | --- |
| Forward horizontal banks | 21 upper, 16 lower | 25 upper, 14 lower | W3 pp. 164–167 explicitly lists U 570. W1 pp. 53–54 agrees on the starboard extension. The four rising openings ahead of the horizontal row on each side and one isolated high vent over number 12 are additional. A 0.50 m pitch and first horizontal station +22.44 are visual reconstructions. |
| Central opening | −14.61 to +12.19 | −14.61 to +10.19 | W1 pp. 64–66. The first explanation on p. 64 reverses the relationship. The annotated examples and counting argument on p. 65 place the forward break after 21 port and 25 starboard. Use the resulting **shorter starboard channel**. Approximate 0.60 m rib rhythm, two heavier interruptions each side. The exact end treatment and supports remain open. |
| Above the channel | 15 upper and 8 lower medium vents | 12 upper and 8 lower | W1 pp. 56–58 shows early paired variants, including comparable U 571 and U 566 entries. These are illustrative side-specific choices. A U 570 count for this group is still needed. |
| At the gun | Ten in a curved group | Ten in a curved group | W1 pp. 60–61 lists U 570 in the ten-paired group. Retain the Phase 3.6 distribution as openings. Relative shape is better supported than diameter or bilateral registration. No raised breakwaters. |
| Aft row and exhaust | 25, oval above | 25, oval above | W1 pp. 53, 55–56, 62–63. Early continuous row, narrow aftermost opening, isolated high slot, three elongated returns and early style 2 oval. Count and outlet subtype are class choices. No later shroud assumed. |
| End details | Three at the stem | Two at the stem | W1 pp. 150–152, class comparison. The counter has three slots per side. Hull-side groups around plane guards, lower bow recesses, aft door detail and exact number of smaller vents await identifiable photos. |

## Matched camera register

The [camera file](phase-37/views.json) stores eye, target and either orthographic width or vertical field of view in degrees. The first five use orthographic projection. Elevations and overhead use 1,920 × 456 at 70 m width, bow and stern use 1,104 × 936 at 18 m. The overhead up vector points to port. The next 15 views use perspective at 1,104 × 621. These 20 inspections isolate a stationary, level hull on a pale background with antialiasing, hemisphere light (1.97) and a fixed directional light from (5, 9, 4) at 2.15. This exposes the underside and removes wave occlusion. It does not alter visitor cameras or lighting.

For the three running views use [the Phase 3.6 capture method](exterior-audit.md#repeating-the-comparison), seed 4952, Medium at 960 × 540. Capture Surface at 4 seconds, then request Submerged and advance 18 more seconds before the two submerged views. The moving water, pitch and camera offsets are reproduced across builds. The baseline inspection sequence preceded modelling. The same views were repeated after the changes.

| Camera | Reference | Phase 3.6 | Phase 3.7 |
|---|---|---|---|
| Starboard elevation | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-starboard.jpg) · The forefoot was shallow and the aft keel narrow. | [After](phase-37/after-starboard.jpg) · Compare the longer low bow, rising afterbody and broader keel. The lower guide follows the body and excludes the skeg. |
| Port elevation | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-port.jpg) · Continuous vents and a square exhaust matched the opposite side. | [After](phase-37/after-port.jpg) · The stepped shoulder and separate short port bank are visible. The exhaust follows the early class pattern. |
| Deck plan | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-overhead.jpg) · The deck narrowed evenly forward and was too broad aft of the tower. | [After](phase-37/after-overhead.jpg) · The gun platform now widens separately. The asymmetric closures divide storage from the central passage. The rails and planes extend beyond the deck guide. |
| Bow elevation | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-bow.jpg) · The forward planes sat high and the tank lobes were narrow. | [After](phase-37/after-bow.jpg) · Low fixed planes and fuller shoulders follow the transverse evidence. The guards remain estimated. |
| Stern elevation | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-stern.jpg) · The twin rudders were widely spaced and the keel thin. | [After](phase-37/after-stern.jpg) · The revised rudders bracket the central skeg. Propeller axes and rotation remain independent. |
| Forward deck | [P2](https://www.uboatarchive.net/U-570/U-570Photo2.htm) | [Before](phase-37/before-foredeck.jpg) · A circular buoy cover and generic discs stood above wide seams. | [After](phase-37/after-foredeck.jpg) · A low port buoy cover, loading panels and housed bitts distinguish the areas ahead of the gun. The open inspection configuration is excluded. |
| After deck | [P3](https://www.uboatarchive.net/U-570/U-570Photo3.htm) | [Before](phase-37/before-aftdeck.jpg) · The afterdeck was broad and almost bare. | [After](phase-37/after-aftdeck.jpg) · Look along the slotted timber and tank shoulders towards the after escape and service covers. Weld positions remain illustrative. |
| Storage covers | [P1](https://www.uboatarchive.net/U-570/U-570Photo1.htm) | [Before](phase-37/before-storage.jpg) · Two circular hatches represented the deck loading areas. | [After](phase-37/after-storage.jpg) · Divided lids close the external stowage runs. The adjacent port group follows the space marked for a boat on the drawing. Its contents are unresolved. |
| Stem and tread | [W1](https://www.uboatarchive.net/Modeling/the_wolf_pack_compr.pdf) | [Before](phase-37/before-grip.jpg) · Planking reached the tip and a single rod took the wire. | [After](phase-37/after-grip.jpg) · Steel tread, the lead eye, forward fairleads and flush pair occupy the taper. No cutter or later British fittings are shown. |
| Anchor well | [B](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) | [Before](phase-37/before-anchor.jpg) · A straight exposed rod and simple hooks stood off the plating. | [After](phase-37/after-anchor.jpg) · A shallow cheek, hawse opening and shaped flukes follow the starboard taper. The anchor count is firm. The recess profile is comparative. |
| Mooring station | [B](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) | [Before](phase-37/before-mooring.jpg) · The after third lacked its housed bollards. | [After](phase-37/after-mooring.jpg) · Both pairs flank the engine access area. Seat positions, head outlines and box assignments are estimates. |
| Starboard shoulder | [P3](https://www.uboatarchive.net/U-570/U-570Photo3.htm) | [Before](phase-37/before-tank.jpg) · A featureless narrow lobe ran below a row of simulated slots. | [After](phase-37/after-tank.jpg) · The crown rolls into the body beneath open casing bays. The circular and oval plates have uncertain functions. |
| Port shoulder | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-shoulder.jpg) · The body met the old tank with a pointed taper. | [After](phase-37/after-shoulder.jpg) · The shorter, lower return follows the transition towards frame 14. The seam pattern remains provisional. |
| Exhaust and stern vents | [W1](https://www.uboatarchive.net/Modeling/the_wolf_pack_compr.pdf) | [Before](phase-37/before-exhaust.jpg) · A rectangular grille interrupted the aft row. | [After](phase-37/after-exhaust.jpg) · The early oval exhaust sits above the long row. The exact August outlet style is unconfirmed. |
| Aft mooring | [B](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) | [Before](phase-37/before-transom.jpg) · Fixed posts and two single struts stood on timber. | [After](phase-37/after-transom.jpg) · A housed centre pair, two tripod supports and low covers stand on a steel end. The light and terminal hardware remain incomplete. |
| Keel and afterbody | [B](https://www.uboatarchive.net/U-570/U-570BritishReport.htm) | [Before](phase-37/before-keel.jpg) · The keel pinched out early and the stern taper was steep. | [After](phase-37/after-keel.jpg) · A wider box blends into the afterbody. The V-shaped shoe remains a visual approximation. |
| Stern gear | [R](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) | [Before](phase-37/before-gear.jpg) · The rudders had narrow edges and an oversized after plane chord. | [After](phase-37/after-gear.jpg) · Deeper shoe, short thick planes, rounded guards, bearing details and twin rudders. The moving screws retain their existing shafts. |
| Forefoot | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-stem.jpg) · The underside turned up early and the planes were too high. | [After](phase-37/after-stem.jpg) · A deeper forefoot leads into the rounded stem. The plans show cutters omitted by the captured boat. The lower port recesses remain unresolved. |
| Starboard drainage | [W3](https://www.uboatarchive.net/Modeling/the_wolf_pack_3.pdf#page=164) | [Before](phase-37/before-starVents.jpg) · Both sides shared a single line of repeated shapes. | [After](phase-37/after-starVents.jpg) · 25 horizontal upper openings and 14 lower openings, plus a four-slot rise and an isolated high vent. The exact pitch is inferred. |
| Port drainage | [W3](https://www.uboatarchive.net/Modeling/the_wolf_pack_3.pdf#page=164) | [Before](phase-37/before-portVents.jpg) · The shorter upper row was missing. | [After](phase-37/after-portVents.jpg) · 21 horizontal upper and 16 lower openings. The longer port channel reaches farther forward under the deck. |
| Surface passage | [C](https://www.uboatarchive.net/U-570/U-570CapturePhotos.htm) | [Before](phase-37/before-surface.jpg) · The old visible waterline followed a generic width blend. | [After](phase-37/after-surface.jpg) · The foam now follows sampled tank and hull sections. The historical sea state and loading cannot be reproduced from a photograph. |
| Submerged passage | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-submerged.jpg) · The previous planes sit above the moving screws. | [After](phase-37/after-submerged.jpg) · Check the revised tail silhouette in the same water and light. This is a rendering check only. |
| Submerged bow | [D](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | [Before](phase-37/before-underbow.jpg) · A lighter forward body carried high planes. | [After](phase-37/after-underbow.jpg) · The low fixed foils and their guards are visible below the fuller forefoot. Their span and fairing details remain inferred. |

## Verification and outstanding work

The inspection found a dark overlap on the metal foredeck where the old backing and tread shared a surface. Recessing the backing cleared the visible strip. The outer return of the after wire support was moved off a small panel. The first check of the refaired run aft found a 1.4 mm intrusion into a sampled pressure ring at X −25.15 m. The circular upper arc is now retained inside the pressure envelope's longitudinal limits. Flattening of that arc is confined to the ends beyond the envelope.

The narrower after deck also brought the wire across the former clearance probe. The updated test checks a 0.40 m strip from absolute Z 0.99 to 1.39, previously 0.47 m from 1.04 to 1.51. The forward return test follows the revised deck edge at X +10. The 0.28 m sideways clearance test beside the fairwater remains. There is **no** complete body, headroom, turning or climbing simulation. The visible decking does not cut through to compartments. The low edge of a dark-backed slot can be visible at oblique angles. Thin wires, small fasteners and planking can alias at distance. Connections use overlapping solids and the plates lack internal structure. Future inspection should verify support castings, submerged intake screens, aft taper and sight lines on hardware.

- TypeScript, the production build and portable build passed. The Vite warning concerns a 672.03 kB minified script (177.19 kB gzip).
- 44 automated tests passed. The six additions cover guide fit, physical slots and spacers, closure and bitt clearances, both pierced sheets, the waterline and sampled stern blade clearance. Existing tests include all 101 pressure sections, bridge routes, operating modes and independently rotating propellers.
- The repository and standalone comparison viewers decoded all 46 images, the section chart and three outline layers in Chromium. The divider and guide toggle were exercised. The browser blocks direct file navigation in the test environment, so the local viewer used served resources and the embedded copy loaded from memory with networking disabled.
- Production Chromium completed Surface → Periscope → Submerged → Deep → Periscope → Surface, then Surface → Periscope → Deep → Submerged → Periscope → Surface. All ten transitions locked the inputs, advanced progress and restored controls at the expected depth (0.0, 8.4, 35.0 or 105.0 m). Checked help, orbit, zoom, reset, fullscreen, resize, the underwater underside and all three presets. No page or console errors. Only the local HTML, JS and CSS were requested.

- The standalone application also completed Surface → Periscope → Surface with network access disabled and no browser errors. As with the standalone report, Chromium received the HTML in memory.

### Performance

The assembled model went from 106,092 to 168,538 triangles and from 14 to 16 meshes, including the two independent rotors. Much of the increase is real cut edges and return faces. The small fittings still share material batches. No added offscreen passes or imported textures.

Measure synchronous draw time in headless Chromium with SwiftShader WebGL 2 at pixel ratio 1, nominal 480 × 270 and the usual Low render scale. The boat runs at Surface for four seconds. Use eye (55, 14, 48), target (10, 0.5, 0), 32° vertical field and add the current X offset to both coordinates. Warm up once per preset, then average five unchanged draws with a one-pixel readback. The timings include synchronisation and software rasterisation. They do not predict frame rate on a discrete GPU.

The first development samples varied substantially with competing Cloud work, especially Low. The table uses a separate sequential run after browser and test jobs finished, with the archived Phase 3.6 source first and the final working tree second on the same machine.

| Preset | Phase 3.6 ms | Phase 3.7 ms | Change |
| --- | ---: | ---: | ---: |
| Low | 770.26 | 921.84 | +19.7% |
| Medium | 1275.46 | 1655.92 | +29.8% |
| High | 1635.64 | 2138.26 | +30.7% |

This is a measured software-rendering regression on all presets. The small sample, CPU variability and synchronous readback limit the comparison. Hardware WebGL, mobile and other browsers remain untested. Profile the perforated side strips, small rounded fittings and deck returns on a GPU. Before reducing geometry at distance, check that the different vent banks and deck silhouettes remain readable and that the close view retains its open slots.
