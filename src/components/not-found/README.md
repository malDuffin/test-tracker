# 404 page: "Lost at Sea"

A friendly 404 page. A floating 4, 0 and 4 ride simulated water behind the heading,
and a clear **Go to home** button (plus **Go back** when there is history) is visible
straight away. The animation only ever sits behind the content.

## Where the idea comes from

Inspired by the "Lost at Sea" 404 page by Sourany Phomhome
(<https://github.com/souranyp-stack/lost-at-sea>), which itself was inspired by Damir
Sokolovsky's 404 page. That repository has no licence file, so **no code, shaders,
textures or other assets were copied**. This is a separate, much smaller implementation:
a one dimensional water model and three extruded digits drawn in code. Only the idea of
a 404 floating in shakeable water is shared.

This folder is MIT licensed like the rest of the project.

## Files

| File | What it does |
| --- | --- |
| `NotFoundPage.tsx` | The page: real `<h1>`, text, buttons, static CSS backdrop. No three.js. |
| `NotFoundScene.tsx` | Decides if the animation may run, loads it with a dynamic `import()`, watches theme changes. |
| `tideScene.ts` | The three.js scene. Only reachable through that dynamic import, so three.js is never in the main bundle. |
| `waterSim.ts` | Pure water and floating body physics (no DOM, no three.js). Unit tested. |
| `quality.ts` | Pure choice of live or static, and how heavy it may be. Unit tested. |
| `palette.ts` | Reads the app's own theme colours so light, dark and theme overrides just work. |
| `digits.ts` | Outlines of the 4 and the 0. |
| `not-found.css` | Layout and the static backdrop. |

## Behaviour

- **Phones first.** On a phone or tablet the pixel ratio is capped at 1.25, the water has
  half the columns and there are far fewer bubbles. If frames run slow it lowers the pixel
  ratio, then hides the bubbles, then gives up and shows the static backdrop.
- **Pauses when the tab is hidden** and stops the animation loop completely.
- **Static version** (plain CSS, same colours) for `prefers-reduced-motion`, no WebGL, a lost
  WebGL context, Save-Data or a 2G connection, or a device reporting 1 GB of memory or less.
- **Interaction:** move across the water to make ripples, drag sideways to slosh it, tap a
  digit to bounce it. A shaken phone sloshes the water (no permission prompt is shown, so on
  iOS this only works where motion access is already allowed).
- **Theme:** the background and brand colour are read from computed styles (`bg-background`
  and the `bg-primary` Go to home button), so any colour format works. A mutation observer
  re-reads them when `class`, `style`, `data-theme` or `data-rdp-theme` change on the page.
- **Accessibility:** the canvas and the static digits are `aria-hidden`; the heading reads
  "404. Page not found" (translated); buttons have visible focus rings.
