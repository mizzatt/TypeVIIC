# Working on Type VIIC

- Read README.md, PROJECT_SPEC.md, ARCHITECTURE.md, ROADMAP.md and HISTORICAL_REFERENCES.md before making changes. Check the current branch and preserve unrelated work.
- Scope each task to the requested phase. Preserve working modules and the shared model. Keep scene, UI, input, rendering, environment and simulation responsibilities separate. Extend the camera and future system contracts where practical.
- Use strict TypeScript, Three.js, Vite, HTML, CSS and npm. Keep dependencies minimal and the runtime static, local and free of API keys. Commit lockfile changes with dependency changes.
- Keep one unit equal to one metre. Follow the documented axes. Put design dimensions in src/config/dimensions.ts and environment, camera and quality parameters in src/config/settings.ts.
- Update relevant documentation and roadmap entries with changes. Explain operation and limitations in language accessible to a non-developer.
- Install with npm ci on a fresh checkout. Run npm run typecheck, npm test and npm run build before declaring work complete. For interactive or visual changes run the README browser checks, inspect the console and test repeated transitions, resizing and presets. Add regression tests when practical. Report actual outcomes and anything that could not be tested.

## Permanent requirements for every phase

Prioritise historical accuracy, realistic rendering and immersive exploration. Apply the [project standards](PROJECT_SPEC.md#standards-for-every-phase) to the work in scope. Improve quality progressively within the existing roadmap.

### Historical evidence

Original German engineering records govern design across the entire project. Use this order for every phase, past and future, including hull, fittings, equipment, machinery and interiors.

1. Original German construction drawings, lines, transverse sections, installation drawings and engineering specifications.
2. Kriegsmarine technical manuals, construction requirements and technical personnel records.
3. Contemporary German yard records, production specifications and documented design revisions.
4. German period photographs of construction and operational appearance.
5. Contemporary Allied inspections and measurements, particularly of U 570.
6. Documentation and photographs of compatible early Type VIIC boats.
7. Other Type VII variants only where the same construction can be demonstrated.
8. Survivors, restorations, specialist research and detailed models.
9. Dedicated simulations such as UBOAT and Wolfpack for visual comparison only.

Use drawings to establish intent and dated photographs and boat records to establish the actual August 1941 fit of U 570. Preserve reliable boat-specific evidence when a general design disagrees. Investigate series or yard variation, revision, refit, measurement datum and interpretation before resolving the discrepancy. Record remaining conflicts. Use compatible early boats beyond U 570 and explain their applicability. Reopen previous decisions whenever stronger evidence emerges. Track these in the [retrospective register](docs/evidence-review.md).

- Use the early wartime Type VIIC with U-570 in its 1941 configuration as the principal reference. Consult original drawings, contemporary photographs and inspection records wherever available. Identify the boat, date and configuration shown. Document the evidence and justification before adopting any feature from a later variant or refit.
- Maintain [HISTORICAL_REFERENCES.md](HISTORICAL_REFERENCES.md) as the reference register. For each major component, cite the relevant sheet, photograph or passage and distinguish supported details, reconstruction choices and unresolved approximations. Record conflicting evidence. Never invent missing details.
- Check proportions, position, materials, construction and how crew could reach and use each fitting. Inspect access routes and clearances from the crew's point of view.

### Operational configuration · permanent

For every exterior and interior component, establish separately whether it existed, what could be seen from the relevant viewpoint, and its normal state in the scene. Record the evidence for geometry, placement, protection and access. Identify retractable, removable, covered and concealed parts. Distinguish sections through machinery from surface plans. Inspection, maintenance, construction, loading, capture and harbour photographs document those conditions. Require independent support before treating their fittings as deployed during normal running. Label inferences and omit unsupported projections.

Use [the August 1941 underway review](docs/underway.md) for the default sea scene. Keep variable fittings independently authored where practical. Check both ends and compare the [inspection cameras](docs/phase-38/views.json) and tests/underway.test.mjs when altering the deck, casing or aerials.

Keep [the two scopes and UZO](docs/periscopes.md) distinct. Preserve the guide clearances, lowered underway poses, station identities and window-based viewing depths. Check both selections, their exchange, [matched cameras](docs/phase-39/views.json) and tests/periscopes.test.mjs when editing this area.

### Rendering and assets

- Aim for the realism and immersion of dedicated submarine simulations. Avoid a cartoon, plastic or simplistic procedural appearance. Prefer procedural geometry where it holds up at inspection distance.
- Progressively refine physically based materials, roughness, textures and normal maps for painted steel, exposed metal, brass, rubber and timber. Give edges, joints, weathering, corrosion and wear a physical basis.
- Improve natural light and colour, environmental reflections, contact shadows, ambient occlusion, water interaction, wet surfaces, underwater light attenuation and visibility. Preserve browser performance.
- Use external textures and detailed 3D assets where they materially improve the result. Verify redistribution rights for every external asset before inclusion. Document its source, creator, licence, permitted uses and required credits. Include applicable notices in distributed builds.

### Exterior continuity

Keep the gun displays static. Preserve the independent local shaft axes, accumulated travel signal and clear passage around the tower. Before changing the exterior, consult the [Phase 3.7 hull and deck study](docs/hull-deck-audit.md), the [Phase 3.6 exterior audit and camera pairs](docs/exterior-audit.md) and [Phase 3.5 views and settings](docs/phase-35.md). Repeat the relevant checks in tests/access.test.mjs, tests/exterior.test.mjs, tests/historical-exterior.test.mjs and tests/hull-deck.test.mjs. Keep close inspection cameras separate from visitor controls.

### Every significant modelling or rendering change

1. **Before editing**, capture the affected area in context and close up. Record camera position, target, field of view, viewport, lighting, depth, motion state and graphics preset so the views can be repeated.
2. **After editing**, repeat the same views. Compare the pair with appropriate historical references. Inspect close up from multiple angles for intersections, gaps, clipping, flicker and other visual artefacts.
3. Compare performance on Low, Medium and High using the same scene and device. Record frame times or frame rates, test conditions and any regressions.
4. Share or link the paired views and report observations, sources, remaining inaccuracies, visual limitations and untested areas. Passing automated tests alone cannot establish historical accuracy or visual quality. Never claim historical accuracy or photorealism without sufficient evidence.

### Underwater exterior

Use the [Phase 3.10 audit](docs/underwater.md) and [inspection views](docs/phase-310/views.json) when revisiting the hull, moving surfaces or water contact. Preserve the distinction between fixed supports, local moving batches and the common body transform. Check intermediate poses, the wet shoulder and both window states. Keep the four forward and one aft shutter contours closed and all listening faces inert. Run tests/underwater.test.mjs with the full suite. Recheck the unresolved aft area against a dimensioned installation sheet before treating the blade outline as settled.

### Historical acceptance for the whole vessel

Apply the existing evidence hierarchy retrospectively and in every future phase. Suitable original German construction drawings govern visible geometry. Equipment and installation sheets govern shape, scale, placement and mounts. Register sections and plans to the vessel datum before modelling. Audit inherited dimensions, including prototype values. Correct existing work where better evidence contradicts it. Keep a record of measured dimensions, scaled readings, overlays, discrepancies and the resulting changes. Inspect matching close and visitor views. Citations and passing tests alone cannot demonstrate compliance. Use assumptions only after a reasonable search for suitable evidence. Record every significant uncertainty, inaccessible source and unresolved visual issue. Resolve correctable historical errors and visible defects before declaring completion. Phase 5 remains incomplete pending the owner's visual acceptance.
