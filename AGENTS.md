# Working on Type VIIC

- Read README.md, PROJECT_SPEC.md, ARCHITECTURE.md, ROADMAP.md and HISTORICAL_REFERENCES.md before making changes. Check the current branch and preserve unrelated work.
- Scope each task to the requested phase. Preserve working modules and the shared model. Keep scene, UI, input, rendering, environment and simulation responsibilities separate. Extend the camera and future system contracts where practical.
- Use strict TypeScript, Three.js, Vite, HTML, CSS and npm. Keep dependencies minimal and the runtime static, local and free of API keys. Commit lockfile changes with dependency changes.
- Keep one unit equal to one metre. Follow the documented axes. Put design dimensions in src/config/dimensions.ts and environment, camera and quality parameters in src/config/settings.ts.
- Maintain a historical exploration focus. Record sources, uncertainty, configuration dates and approximations in HISTORICAL_REFERENCES.md. Avoid presenting illustrative geometry as verified.
- Update relevant documentation and roadmap entries with changes. Explain operation and limitations in language accessible to a non-developer.
- Install with npm ci on a fresh checkout. Run npm run typecheck, npm test and npm run build before declaring work complete. For interactive or visual changes run the README browser checks, inspect the console and test repeated transitions, resizing and presets. Add regression tests when practical. Report actual outcomes and anything that could not be tested.
