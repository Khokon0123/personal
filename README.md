# Khokon Barua — Portfolio

3D scroll-driven portfolio: a rigged hand, glass skill icons and a shader
background in one WebGL scene (Three.js), smooth scrolling (Lenis).

## Run it
```bash
npm install
npm run dev        # open the local URL it prints
```

## Deploy (Vercel)
```bash
npm run build      # outputs to dist/
npx vercel --prod  # or connect the folder/repo in the Vercel dashboard (framework: Vite)
```

## Edit content
Everything you'd want to change lives in **`src/content.js`**:
hero text, story, skills + proof, projects (stats, videos, links),
experience, campus, process steps, ways to work, contact topics.

Media lives in `public/media/` (videos + poster images, portrait, drone photo).
Résumé: `public/khokon-barua-resume.pdf`.

## Files
- `src/scene.js` — renderer, background shader, glass icons, bloom
- `src/hand.js` — hand rig and poses (point, pinch, 1–4, palm…)
- `src/main.js` — page markup, scroll timeline, overlays, cursor
- `src/style.css` — design tokens (midnight violet), type, layout

## Credits
3D hand: WebXR Input Profiles "generic-hand" (MIT, © Amazon) — `public/models/HAND-LICENSE.md`.
Skill logos: Simple Icons (CC0).
