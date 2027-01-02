# Phase 5.1H · Motor room and stern

[Eight before and after pairs](comparison.jpg) · [Closer views](details.jpg) · [Visitor walkthrough](walk.jpg)

## Registration and configuration

The [Krupp Germaniawerft arrangement A 01015](https://www.uboatarchive.net/U-570/U-570GeneralPlanEnclosureA.htm) covers U 570. Use the [existing registration and overlay](../phase-51/registration.md) for scale, the German elevation for the end of the casing and sections 6 and 14 for the narrowing hull and motor wells.

The room-side end is near column 620 on the 4066-pixel sheet. Frame 16½ is near 971. At 47.3 pixels per metre the difference puts the end 7.42 m aft of the −15.10 m door. The axis is near row 711 and the machinery flat near 775, roughly 1.35 m apart. With the existing −2.29 m local flat, the adopted centre is X −22.53, Y −0.97, Z 0 m. Back-projecting that point gives column 620 and row 712 relative to the flat. The previous −22.05, −1.13 location was about 23 pixels forward and seven lower. Allow roughly 0.1–0.25 m uncertainty in scaled readings. The visitor still stops at X −21.69. The plate, cradle and shell stay behind that limit.

## Component evidence

| View | Record | Reconstruction and limits |
| --- | --- | --- |
| Closed after door | [US inspection photo 33](https://www.uboatarchive.net/U-570/U-570Photo33.jpg) | The pale shallow face, small wheel, V, side hinge and lower line replace the large wheel and generic crossbar. The image gives a wheel roughly a sixth of the door diameter. The room-facing hinge is on the viewer’s left looking aft. The plate inscriptions other than V are unresolved. Their strokes represent texture. The closed display has no exposed bore or operating mechanism. |
| Steering assembly | Photo 33 upper right and [ONI II.B.6](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) | The suspended horizontal body, gearbox, resilient hangers and steel flanges with a flexible disc follow the inspection. Fin count, offsets, shapes of the hangers and concealed shaft termination are estimates. |
| Electric drive | [British survey](https://www.uboatarchive.net/U-570/U-570BritishReport.htm), Main Motors and Main Motor Switchboards §§5–11, [P30](https://www.uboatarchive.net/U-570/U-570Photo30.jpg) | Retain the paired tandem sets, lowered wells and enclosed switch fronts. Add holding lugs, paired fasteners, cover catches, insulating pulls, end panels and heavy leads. Exterior covers stay stationary. The visible metalwork does not simulate internal electrical operation. Terminal spacing, labels and cable routes are reconstructed. |
| Auxiliaries | [P31](https://www.uboatarchive.net/U-570/U-570Photo31.jpg) and [P32](https://www.uboatarchive.net/U-570/U-570Photo32.jpg) | Horizontal compressor to starboard, motor-driven unit and stowed wheel to port. The wheel has a pale backing cover in P32. Retain the stowed state. Connections and lower access covers are visual estimates. The upright casting behind the hinge follows the silhouette in P33. Its identity is uncertain. |
| Patrol condition | ONI mentions flexible ventilation connections in the after room. British room inventory includes stores and auxiliaries. | A coiled line, strapped bag, secured mug, small can, tool pouch and work cloth suggest everyday use. Their positions, the two lipped cabinets and material colours are artistic choices. No evidence establishes the possessions of a particular watch. The captured boat’s loose articles are not assumed to be its sea stowage. The aft lamp was shifted 0.46 m aft to illuminate the revised face. Its exact station remains unknown. |

All added meshes use project geometry and procedural finishes. No reference photographs or external assets are distributed. The original German sheet does not resolve the detailed rear service routes. Seek an installation drawing and a clearer view behind the steering motor.

## Inspection

In the [camera list](rooms.json) entries are X, Z, crouch flag, yaw and pitch in radians. The eight pairs show, in order, the aisle looking aft and forward, the stern from standing and crouched eye heights, a motor well, a switchboard, port gear and the starboard compressor. Left is the previous build. Right is the revision. The four extra views show steering, the mug tray, the work cloth and bag. Captures use the first-person camera, 68° vertical field, 640 × 360, normal lamps, surface, vessel at rest relative to camera, interior layer with antialiasing.

The first pass left an unattached cable end and the dark plate on the wrong side of the face. The corrected routing terminates at the outboard box. The hinge and identification plates now follow P33. Checked the footings against the narrowing shell and separated adjacent cable drops. The uniform switch bank and uncluttered floor still look cleaner than the inspection photographs. Small joints, occluded bracket contacts and exact mounting depths remain unverified.

Walk from the diesel flat, open the door and follow the centre passage. Check both eye heights, switch the lamps with L, dive and surface and return through the same doorway. The Chromium run uses a sampled simulation clock at 832 × 468 and a 390 × 744 return view. Geometry tests check the visible face, starboard hinge, hull envelope and central passage.

### Render timings

Chromium SwiftShader at 480 × 270, full scene after four simulated seconds on the surface, eye (−16.1, −0.4, 0) towards (−21.6, −0.7, 0), 70°. Mean time in ms for two synchronised frames following one warm-up, including readback.

| Preset | Previous | Revision | Final repeat |
| --- | ---: | ---: | ---: |
| Low | 1081 | 1297 | 1294 |
| Medium | 1292 | 1529 | 1500 |
| High | 1253 | 1504 | 1490 |

All three were slower, by roughly 16–20% in the final repeat. The sample is small and software rendered. The added static detail shares the existing room batch and visibility limits. Measure on hardware before making a real-time performance claim.

### Verification record

All 112 tests passed, including the new envelope, aisle and closed-face checks. TypeScript, production and portable builds succeeded. The browser run reached X −21.672 m, switched between standing and crouching, completed Surface → Deep → Surface → Submerged → Surface, dimmed and restored the compartment and walked back into the diesel room. No page or console errors were observed. The narrow viewport used desktop Chromium emulation.
