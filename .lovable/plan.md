# Namma Kavacha usability and reliability

## Goal
Restore a usable crime map, make link analysis reveal meaningful relationships from current FIR data, and ensure Kavacha AI uses a deployment-ready integration. Add restrained, consistent motion and depth to the shared experience.

## Work
- Make the map render on a public basemap by default, with clear incident/status distinctions and usable map controls.
- Improve graph search and relationship discovery across shared people, stations, districts, and crime categories; make selected-case context clearer.
- Update Kavacha AI's server call to the supported gateway integration, preserve the current model, and handle deployed-service errors safely.
- Add consistent page transitions and polished depth/motion while honoring reduced-motion preferences.
- Verify map, graph search, AI request handling, page metadata, and the final preview; keep unrelated behavior unchanged.

## Technical details
- Keep Leaflet browser-only and retain the existing data store as the source for map and graph updates.
- Keep AI calls inside the existing TanStack server-function boundary; do not expose credentials to the browser.
- Prefer existing semantic color tokens and Framer Motion; avoid new visual dependencies.
