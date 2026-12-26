# How the crew reached the bridge

The previous ladders ended inside the circular rear platform. A crew member following either ladder would have met the underside before reaching the last rung. The drawings show a narrow section **between the platform and the bridge screen**. That is where the model now places the climb on each side.

From the main deck, face the tower, climb the individual rungs and use the grips on the trailing edge of the screen. Duck beneath the sloping top rail and step inboard. From that landing, turn forward to the open bridge or aft to the gun platform. They share a floor. The middle rail ends at the last platform post. There is no gate or hole through the gun platform.

This is a plausible reconstruction for an early Type VIIC. The exact climbing sequence and a matching pair of rung banks on U-570 remain unconfirmed.

## Evidence and interpretation

| Source | What it supports | Limits |
| --- | --- | --- |
| [U-570 general plan, David Taylor Model Basin, 1942](https://www.uboatarchive.net/U-570/U-570GeneralPlanDavidTaylorHR.htm) | The horizontal view shows the sides narrowing ahead of the circular platform. The longitudinal view places the enclosed conning tower over the control room, with upper and lower access between the periscopes. | This redraw of the captured arrangement does not resolve individual steps. Using the [project scan scale](../HISTORICAL_REFERENCES.md) gives an approximate hatch station of X +2.5 m. |
| [Type VIIC preliminary manual, effective 15 July 1940](https://www.uboatarchive.net/Manual/Manual.htm), [drawing 1](https://www.uboatarchive.net/Manual/ManualVIICDrawing1.htm) and [drawing 3](https://www.uboatarchive.net/Manual/ManualVIICDrawing3.htm) | Follow the top rail forward to the bridge screen. The middle bar stops earlier. The side elevation shows two short grips at the screen edge and a common upper level. The gap beneath the top rail suggests a crouched transfer. | The gap is visible in elevation. Usable width and crew posture are inferred. These are class drawings. |
| [U-570 inspection photographs](https://www.uboatarchive.net/U-570/U-570Photographs.htm), especially 1, 3, 5, 6 and 9, [profile](https://commons.wikimedia.org/wiki/File:U_570.jpg) and [entry into Barrow dock](https://commons.wikimedia.org/wiki/File:German_U-Boat_U-570_enters_dock_at_Barrow-in-Furness_after_her_capture.jpg) | The exterior views help locate the screen, platform and rail. The bridge views show the binocular pedestal and the view aft past the attack periscope. Photo 9 identifies a ladder leading up to the bridge on the right of the image looking forward. | Photo 9 is inside the tower. It cannot establish which exterior side had steps. The capture and dock views do not give clear matched port and starboard detail. |
| Dougie Martindale, [The Wolf Pack, second edition, 2022](https://www.uboatarchive.net/Modeling/the_wolf_pack_compr.pdf), pp. 37 and 40, photographs A14 and A17 | Compare the starboard rung area on U-751 in January 1941 with the port steps on U-267 at St Nazaire in April 1943. These support rows of individual fittings on the casing. | The two sides are on different boats. U-267 is a later comparison. Neither photograph establishes a rung count for U-570. |
| Wink Grisé, “Super-detailing Revell’s 1/72nd Type VIIC U-Boat” in the same volume, pp. 164–165, 167–168 | Describes bent grips, two L-shaped handholds per side at the back of the screen and a rear grab on the UZO binocular column ahead of the hatch. | Secondary modelling research. H27 shows a model. Extra vertical bars described for U-253 and U-441 are omitted pending boat-specific evidence. |
| Accurate Model Parts, [Type VIIC Tower Floors](https://www.uboatarchive.net/Modeling/amp_tower_floor.pdf), pp. 2–3, photo 2 | The rear view of U-586 shows the early platform floor leading into the bridge. Small drainage holes and removable sections served other purposes. | Drainage patterns varied by yard. The viewer uses a simplified continuous surface. |

## Internal route

The [manual](https://www.uboatarchive.net/Manual/Manual.htm) gives 2,630 mm for the tower height above the pressure hull on p. 3. Section A.II describes the control-room connection and the 30 mm steel roof of the pressure tower under the bridge. Its openings list includes one conning-tower hatch. Section A.VIII, p. 83 and the [1941 U.S. inspection report](https://www.uboatarchive.net/U-570/U-570ONIReport.htm) describe the lower hatch coaming or skirt.

The route runs from the bridge through the **upper hatch**, into the enclosed conning tower and through a **separate lower hatch** to the control room. The model places the upper coaming and closed cover between the periscopes. The sight column has moved forward of the lid, with its grip facing the hatch. An aperture exists under the lid. The plate thickness across the wider platform is a rendering simplification.

The future lower connection is a reference point on the pressure envelope. Both points use X +2.51 m and Z 0. The bridge floor at Y +3.08 m and pressure crown at Y +0.45 m give the manual's 2.63 m separation. This does not establish exact transverse alignment or a straight ladder through both hatches. The main deck and hull below remain intact. Phase 4 must model the enclosed space, ladder runs, lower opening, coaming and lid travel before anyone can descend.

## What the geometry checks establish

All dimensions below describe the model. Positive X points forward and positive Z to starboard. See [design values](../src/config/dimensions.ts) and [regression checks](../tests/access.test.mjs).

- **Foot of each climb.** The Phase 3.7 deck is at Y +1.18 m. The horizontal casing rail turns in before reaching the steps. A 0.40 m wide, 1.61 m high test volume passes under the platform from aft on each side. Watch the overhang here.
- **Steps.** Five separate 0.39 m wide rungs centred at X +0.46 m project 0.16 m from the casing. Six equal rises of about 0.317 m include the first and last steps. Tests probe each tread, the space behind it and a 0.48 m wide climb outside the rungs.
- **Landing.** Tests locate both handholds and the top rail. A 0.48 m wide by 1.055 m high box fits across the side under the rail. Further boxes check 0.44 m wide by 1.80 m high passages alongside the periscope and aft gun. Downward rays check footing along both routes.
- **Hatch.** The nominal 0.62 m bore, lip, hinge, wheel and sight offsets are estimates. Tests compare the closed assembly with the tower built without its lid, checking a clear central volume and rays at 0.29 m radius. The lower point lies within the control-room planning zone.

These static checks can catch a misplaced rail, missing step or projecting platform. They cannot show that a person can turn, reach, lift a lid or pass in both directions. Phase 4 should test the complete body and camera through each movement, including the crouch, against the moving boat. Keep the documented rail geometry unless better evidence emerges.

## Outstanding research

Seek dated close-ups of **both sides of U-570** before British alterations and a dimensioned yard drawing of this tower fit. Check rung number, spacing, projection, symmetry, grab attachment, final post and aerial lead. Confirm the hatch diameter, hinge orientation, open-lid clearance, internal ladder offsets and lower hatch skirt against conning-tower sections. Keep these details provisional until then.
