# Type VIIC · U-boat Explorer

[Open Type VIIC on GitHub Pages](https://mizzatt.github.io/TypeVIIC/)

Original German engineering records govern the design in all phases. Check actual construction against dated U 570 evidence. Apply the [permanent evidence order](HISTORICAL_REFERENCES.md#permanent-evidence-order) and [revisit earlier decisions](docs/evidence-review.md) as stronger sources emerge.

Follow a moving early wartime Type VIIC from the surface into deep water. Choose any of four operating modes, watch the boat change trim and orbit it throughout the passage. The 67.10 m exterior draws on 1941 U-570 evidence. The [historical record](HISTORICAL_REFERENCES.md) explains the reconstruction and its limits. Choose **Explore** to walk through the submarine or climb to the bridge. Press **L** inside to dim or restore the lights in your compartment. Instruments and machinery are static. Audio and scenarios remain future work.

**Phase 5.1F · Enclosed conning tower.** Climb from control and turn aft to inspect the fixed eyepiece and seat. Face forward for the instruments. Look down at the landing to descend. [Evidence and dimensions](docs/phase-51f/audit.md) · [Matched views and walkthrough](docs/phase-51f/review.html)

![Enclosed tower from the landing](docs/phase-51f/after-entry.jpg)

**Phase 5.1E · Galley and petty officers’ mess.** From control, crouch and pass aft through the round hatch. Stand between the bunks and continue to the galley. Facing aft, the stove is on your right. [Review the reconstruction](docs/phase-51e/audit.md) or open the [comparison gallery](docs/phase-51e/review.html) locally.

![Looking aft through the petty officers’ mess](docs/phase-51e/after-aft.jpg)

**Phase 5.1D · Control room.** Choose Explore, then Deep and Surface. Look forward to see the deck pitch or across the boat to see the instrument panel bank. Walk between the pumps and optical well, past the chart drawers and ladder. See the [registration and limitations](docs/phase-51d/audit.md) and open the [comparison viewer](docs/phase-51d/review.html) locally.

**Phase 5.1C · Berth and WC curtains.** Open the [20 comparisons](docs/phase-51c/privacy/review.html) locally to inspect the hanging lengths and smaller WC control. The [evidence review](docs/phase-51c/privacy/audit.md) explains the reconstruction. Curtains stay gathered during exploration.

**Phase 5.1C · Forward cleanup.** Open the [16 comparisons](docs/phase-51c/cleanup/review.html) locally. Look to port just through the round hatch for the No. 2 battery switch bay. Continue forward to the WC, then through the rectangular door for the revised bedding and provisions. The [audit](docs/phase-51c/cleanup/audit.md) separates plan evidence from visual estimates.

**Phase 5.1C · Accommodation revision.** Open the [18 matched views](docs/phase-51c/lighting/review.html) locally to inspect the clear entrances and revised lighting. See the [historical check](docs/phase-51c/lighting/audit.md) for the limits of the evidence.

**Earlier Phase 5.1C review, before curtain removal.** Open the [30 paired views and 16 walkthrough frames](docs/phase-51c/review.html) locally. Drag the divider to inspect the washroom curtain, receivers, berth edges and bow fittings. See the [evidence, clearances and browser checks](docs/phase-51c/audit.md).

**Phase 5.1B · Forward accommodation.** [25 matched views and 12 walkthrough views](docs/phase-51b/review.html) · [Plan and section overlays](docs/phase-51b/overlay.html) · [Evidence and tests](docs/phase-51b/audit.md). Open these files locally after downloading the repository. Enter Explore and go forward through the round hatch while crouching. The captain’s berth is to port, opposite the communications stations. The washroom and provision store flank the door to the torpedo room.

**Phase 5.1A · Forward torpedo room.** Open the [comparison viewer](docs/phase-51a/review.html), [plan overlay](docs/phase-51a/overlay.html) and [short audit](docs/phase-51a/audit.md). In Explore, go forward through the round hatch while crouching, then through the rectangular door. Look down and back from the forward end to see the reserves beneath the temporary boards.

**Phase 5.1 is awaiting visual review.** See the [interior audit](docs/phase-51/audit.md), [drawing overlays](docs/phase-51/overlay.html) and [39 comparisons and 21 visitor views](docs/phase-51/review.html). Open the HTML files locally after downloading the repository. The simulation and comparison viewer work offline. The overlay accepts original plan JPEGs or can request them from the archive.

[Phase 5 baseline](docs/interior-reconstruction.md) · [22 before and after views](docs/phase-5/review.html) · [Phase 4 layout](docs/interior.md)

![View forward from the control room](docs/phase-51d/after-start.jpg)

![Side and plan views with estimated pressure envelope and compartment divisions](docs/dimensions.svg)

[Explore the Phase 3.10 underwater audit](docs/underwater.md). Open the [45-view comparison](docs/phase-310/review.html) locally with its image folder. The divider compares the old and revised model. Views 33–35 show the four closed bow panels and the single aft panel. Try the first four views for silhouette overlays, then expand the six transverse sections. The [historical review queue](docs/evidence-review.md) covers the whole boat.

In the application, orbit below the boat during a depth change to watch the planes turn and settle. The rudders stay straight on the current course. Their separate turn demonstration is available in the inspection viewer only.

[Inspect the two periscopes in Phase 3.9](docs/periscopes.md). Open the [30-view comparison](docs/phase-39/review.html) locally. Try **Height overlay** to compare both raised profiles with the general plan, then **At sea** for each instrument.

[Review U 570 underway in Phase 3.8](docs/underway.md). Open the [comparison viewer](docs/phase-38/review.html) locally and drag across the windlass view. The wheel lies under the deck. Inspect the low port capstan seat, housed bollards, closed storage lids, anchor well and relocated after aerial supports. The [current lid inventory](docs/phase-38/covers.csv) supersedes the earlier schedule.

[Explore Phase 3.7 hull and deck changes](docs/hull-deck-audit.md). The [interactive comparison](docs/phase-37/review.html) works locally from the checkout. Drag the divider across the boat or switch off the drawing guides. The tabulated [deck inventory](docs/phase-37/closures.csv) distinguishes the modelled access and equipment covers.

[Inspect the August 1941 exterior audit](docs/exterior-audit.md) for 17 before-and-after views of the bridge, compass fairing, railings and deck. The source notes distinguish photographs of U-570 at capture from later views of HMS Graph.

[Compare the exterior before and after Phase 3.5](docs/phase-35.md). The screws turn with forward movement. Try a low orbit towards the stern at Submerged depth. Both guns are fixed museum displays. The close inspection views use a separate test camera beyond the visitor orbit limits.

## Run locally

1. Install [Node.js](https://nodejs.org/) 24 LTS, which includes npm. Use a desktop browser with WebGL 2 and hardware acceleration enabled.
2. Download and extract the repository, or clone it with Git. In a terminal, open the folder containing this README and package.json.
3. Run the following commands in order.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>. Leave the terminal open while using the viewer. Press Ctrl+C there to stop it. The initial dependency install needs internet access. Rendering uses local code and generated assets. No account, key, paid service or application backend is required.

## Explore

| Action | Control |
| --- | --- |
| Enter or leave first person | Explore / Orbit button or V. Your position is saved during the session. |
| Walk and look | WASD. Hold either Shift key to run while standing. Then click the scene for mouse look. Escape releases the mouse. Drag to look if capture is unavailable. |
| Dim or restore local lighting | L inside the boat. The enclosed tower has its own setting. |
| Crouch or stand | Tap Ctrl or C. Release Ctrl before pressing W to avoid the browser shortcut. |
| Use a door, climb or use a raised scope | E at the prompt |
| Orbit | Drag with the left mouse button |
| Zoom | Scroll the wheel |
| Reset orbit or face the bow on foot | Curved arrow button or R |
| Change depth | Select any of the four modes at the bottom |
| Choose periscope | Periscope icon in the top bar, then Aft · Attack or Forward · Search |
| Graphics quality | Sliders button, then Low, Medium or High |
| Show controls | Question mark button |
| Toggle fullscreen | Corner brackets or F |

**First walk.** Start in the control room facing the bow. Walk forward along the port passage to the ladder between the periscopes. Press E to enter the enclosed tower. At Surface, press E again to reach the bridge. Walk aft past the periscope support to the side rungs. E takes you down to the main deck. To go below, retrace the route. In the enclosed tower look down at the ladder before pressing E. If you request a dive outside, choose whether to stay or move back to the control room and dive.

**Through the boat.** Approach a door, face it and press E. Tap Ctrl at a round hatch, walk through and tap again once clear. The visitor ducks automatically at the taller rectangular doors. Shift sideways around equipment. The location label includes the direction you face. V leaves the boat in motion and keeps your place.

**View through the optics.** Select Periscope depth and wait for the transition to finish. For Forward · Search, approach the forward column in the control room. For Aft · Attack, go aft of the ladder in the enclosed tower. Press E to look and again to leave. These are forward observation views only. Changing depth or scope also ends observation.

### Choose a depth

| Control | Simulation depth | What to look for |
| --- | ---: | --- |
| Surface | 0 m | Bow spray, broken foam along the casing, a trailing wake and gentle rolling |
| Periscope | 9.3 m aft or 6.6 m forward | Raise the orbit above the sea and zoom towards the bridge. Look for one small head and its narrow wake. |
| Submerged | 35 m | Muted light, drifting particles and less distant detail |
| Deep | 105 m | Darker water and shorter visibility. Zoom in to inspect the hull. |

Both instruments rest in their stands until you enter Periscope mode. The aft instrument is selected initially. Switch at either settled viewing depth to watch the old tube lower and the new one rise. The boat adjusts depth to leave the centre of the selected window 0.65 m above calm water. This is an exterior view. The selection and depth buttons lock together during transitions.

Select a destination directly from any settled mode. The filled button shows the starting mode during a change. The outlined button, direction and status text show the destination. Depth updates in metres below the calm surface datum, excluding wave motion. The percentage shows elapsed transition time. The four buttons unlock together on arrival. You can still orbit, zoom, reset and change graphics quality en route.

Walk aft from control through the petty officers’ quarters and galley. In the [diesel room](docs/phase-51g/audit.md), look slightly up at the moving rods and rockers. Order a dive to stop the engines. They restart when Surface settles.

Continue aft through the diesel room door to the [electric motors and stern](docs/phase-51h/audit.md). Look down between the switchboards to see the motor wells. At the end, crouch to examine the closed door marked V and look up at the suspended steering motor.

A change takes about 5–24 seconds of simulation time depending on the two depths. Slow hardware can extend that time. Try Low for a lighter workload. The speed display uses knots. Surface runs at 17.8 kn, Periscope at 6 kn, Submerged at 8 kn and Deep at 4.5 kn. These are entries on U 570’s speed card. The choice for each depth and the transitions are illustrative. See [motion and water](docs/phase-3.md) for configuration, visual checks and limits.

## Build and test

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Tests use Node's built-in runner on Node 24. They include propeller rotation, aerial clearance and routes past the gun mounts. They cover all 12 directed changes, travel, camera tracking and clearance, water contact, wake decay, assembled model dimensions, the five divisions, walks to both ends, ladder transfers, optical positions and sampled clearance between the pressure envelope and outer mesh. The build checks TypeScript again and writes a static site to `dist/`. Serve the entire directory over HTTP. For local production testing open the preview URL, usually <http://localhost:4173>. Opening index.html directly from disk can block ES modules.

For a single offline file, run `npm run portable` and open `dist/TypeVIIC.html` in the browser. This version includes the compiled script, styles and licence notices inline.

### GitHub Pages

Every push to `main`, including a merged pull request, starts the [Pages workflow](.github/workflows/pages.yml). It uses Node 24, runs `npm ci` and `npm run build`, then publishes only `dist/`. The existing relative asset paths work under `/TypeVIIC/`.

To redeploy manually, open [Actions → Deploy TypeVIIC to GitHub Pages](https://github.com/mizzatt/TypeVIIC/actions/workflows/pages.yml), select **Run workflow**, choose `main` and confirm. Keep **Settings → Pages → Source** set to **GitHub Actions**.

### Browser checklist

- Dim control, enter the tower and return. Check that only control stays dim until L is pressed again. Walk under the bow beams standing and crouched. Check that opening each door reveals the next space without any missing furnishings.

- Try both routes above, each round door standing and crouched, the ladder in both directions, both sides of the deck, and switching cameras midway. Verify the visitor stays aboard at depth, the scene stays dry and either response to the return prompt works.
- Try E at each station with the matching scope raised and with it lowered. Verify the view returns to the same location.

- Open developer tools. Check the console for errors and the Network tab for unexpected third-party requests.
- Confirm the whole boat fits at startup. Watch the waves and boat motion. Orbit toward both ends, scroll in and out, then reset.
- Try Surface → Periscope → Submerged → Deep → Periscope → Surface. Repeat in the opposite direction. Check status, progress, input locking, final depths and smooth levelling. Inspect the underside underwater.
- Exchange scopes in both directions at Periscope. Check the top bar, depth and wake position, verify the tubes move vertically one at a time and look for a clear window above the waves. In other modes verify both are down.
- During a dive and ascent look for the changing line of foam, spray at the bridge, the wake left behind and a continuous change of lighting. Check the scope from above and below. Verify the camera follows forward motion without jumping at reset.
- From above, check the local widening beside the gun, the two different buoy positions, the steel ends and the six housed mooring pairs. Check the rising line of forward vents on each side. Follow the foam as the tank shoulders submerge.

- Check the clear planking forward of the capstan seat. The first bollard pair is offset to port. Look across the low forward wire attachment and along the starboard anchor pocket. At the stern look for a narrow tongue of timber between steel shoulders and the two tripods ahead of the last bollards.

- Check the tapered saddle tanks, bridge, bow planes, stern gear and keel from both sides.
- Inspect both sides of the tower. The separate rungs should reach the narrow landing under the top rail. Look down from above to see the shared bridge and rear platform and the closed hatch between the periscopes.
- Look for the curved metal shelf below the upper wind rim and a continuous steel face around the bridge floor. Follow the wires outside the rungs to the low bars near the gun. The port rail ends sooner than the starboard rail.
- Check the barrel above the rear rail and the two wires to either side. From below the stern check that the top of each propeller moves outboard, the hub stays centred and the speed eases with the boat.
- Try each quality preset. Watch the shadow edges, water detail and canvas resolution. Pixel density is capped by the screen, so Medium and High can have the same backing size.
- Resize the window, enter and exit fullscreen and check the help panel. Confirm buttons remain reachable.

## Project notes

- [Project specification](PROJECT_SPEC.md) and [roadmap](ROADMAP.md)
- [Architecture and coordinates](ARCHITECTURE.md)
- [Historical references and approximations](HISTORICAL_REFERENCES.md)
- [Bridge access review and remaining uncertainties](docs/bridge-access.md)
- [Instructions for future Codex work](AGENTS.md)

MIT licensed. See [LICENSE](LICENSE).
