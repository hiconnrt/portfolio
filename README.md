# JAVA · One Shot

Javokhir Uktamov’s portfolio opens on a bright studio portrait with the name and Work link in view. The visor reflects a planetary system where scrolling plays four project demonstrations and passes a fifth work in progress. The same light that bends around the black hole brings the visitor back to the open helmet and contact details.

## Run it locally

Use Node.js 24 and npm in this folder. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite, usually [localhost:5173](http://localhost:5173/). Use a server so modules, shaders and images load properly. To check the production build, stop the development server or use a second terminal.

```sh
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4174 --strictPort
```

Open [the built site](http://127.0.0.1:4174/). The tests read `dist/`, so rebuild after edits. See [the review report](REPORT.md) for timing, measurements and limitations. The contact sheets in this workspace are local review files. They stay out of Git and the build.

- [Desktop, 1440 × 900](prompt/shots/final-1440.jpg)
- [Tablet, 820 × 1180](prompt/shots/final-820.jpg)
- [Phone, 390 × 844](prompt/shots/final-390.jpg)

## Try the film

Move across the visor, tap it or use the **Show my face** button with the keyboard. **View my work** jumps straight to the first project. Use Tab to reach the links, the dots to jump to a scene and Escape to close a picture or list. Use **Plain view** to read everything as a regular page. The browser remembers that choice. Without JavaScript, the text, images and ordinary links are already in the HTML.

### How scrolling works

Think of a video with a playhead you move yourself. Divide the distance scrolled by the total available distance to get a number between 0 and 1. The director converts this to a position along a path of 15.5 screens, compressed into about 11 screens on phones. Each position gives the camera a location and a point to look at. It also selects a project, a step in its demonstration, the lighting and the text in view. Moving back asks for the earlier values again. The stars, rings and reflections can move while you read without advancing the story.

One Three.js renderer draws the same world into a texture for the glass and then fills the screen with it. The black hole follows curved rays through a rotating disc and samples the scene behind it. The camera falls into shadow, holds there for a fifth of a screen and returns through a widening ring. The opening and closing portraits use one set of layers.

| Scroll position | What to look for |
| --- | --- |
| 0–1.5 | Suit, name, work link and visor wipe |
| 1.5–3 | The reflection expands into space and About appears |
| 3–9 | JM Safe, the simulator, Bluewire Tech, Tech Your Future and JARVIS |
| 9–10.5 | Select a skill to see where it was used |
| 10.5–12.5 | Programs, project links and three documents |
| 12.5–14.5 | Chess and boxing, stretching title, shadow and light |
| 14.5–15.5 | Open visor, email, GitHub and back to top |

### Put your face in the helmet in five steps

1. Take a straight-on head-and-shoulders picture at least 1,500 pixels tall. Keep your eyes level. Use a plain background and soft light from the front and slightly above. Avoid a hat and glare on glasses.
2. Cut out the head and shoulders on transparency, remove personal metadata and export as WebP. Replace only [public/astronaut/face.webp](public/astronaut/face.webp). The transparent one-pixel file currently selects the particle word. Keep the original photograph private.
3. Run `npm run dev` and open [the local fitting screen](http://localhost:5173/?tune=1) on the port Vite prints. The controls require WebGL 2 and a loopback hostname. The visor opens for fitting.
4. Adjust **x**, **y**, **scale** and **rotation**. Aim for eyes just above center, a head about 70% of the glass width and the chin behind the lower rim. Adjust **brightness**, **contrast** and **warmth** to match the suit and a small gold reflection.
5. Choose **Copy JSON**, paste into [public/astronaut/astronaut.json](public/astronaut/astronaut.json) and save. Reload without the query. Check the opening, hover, landing and Plain view on desktop and phone. Rebuild and check the image budgets again.

The fitting screen changes the preview in memory. It never uploads the picture or writes settings to disk. Any picture put in `public/` becomes publicly downloadable if the site is published.

## Where to make changes

| File | Purpose |
| --- | --- |
| `index.html`, `projects/*/index.html`, `404.html` | Copy, links, image alternatives and metadata for all six pages |
| `src/main.js`, `src/ui.js` | View choice, capability checks, menu, clipboard and image viewer |
| `src/film/director.js`, `camera.js`, `stage.js` | Scene timing, anchor stops, camera curves, rendering and quality |
| `src/film/scenes/`, `src/film/shaders/` | Project demonstrations, skills, trajectory, glass, planets and light |
| `src/film/recording.js` | The original recorded simulation, with 40 computers and eight steps |
| `src/astronaut/`, `public/astronaut/` | Portrait interactions, tuning, aligned WebP layers and settings |
| `src/styles/` | Shared tokens, Plain view, film, portrait, project pages and responsive styles |
| `public/assets/` | Public media, icons, font files, licenses and social images |
| `vite.config.js` | Six build entries and bundling settings |

Vite 8 builds the HTML pages and bundles the imports. Three.js 0.188 supplies the camera, meshes and shader passes. GSAP 3.15 includes ScrollTrigger for scroll progress and SplitText for the gravity title. Lenis 1.3.32 smooths wheel input on the same GSAP ticker. Touch keeps native scrolling. Mona Sans from Fontsource is served locally under its [SIL Open Font License](public/assets/fonts/OFL-Mona.txt).

For a new project, keep the homepage, its demonstration and skills, the detail page, neighboring project links, the 404 list, build entries, social preview, sitemap and tests in sync. Keep contact text and mail links consistent across the pages. A future résumé needs a reviewed, public-safe PDF and real links added to the first screen, navigation and landing. Update the no-résumé test when that happens.

## Device check

Open [the performance overlay](http://127.0.0.1:4174/?stats=1) on the computer. For a physical phone, use the same query on a trusted local server serving only the built `dist/` files. Loopback on a phone points to the phone itself. Scroll slowly, reverse, then repeat the orbit and black hole. Watch for sustained drops, jerky input, a jump at the glass or a draw count that keeps climbing on each return to the same view. The count should change between scenes. A slower device can step down from High to Medium, then reuse a rendered black hole during the fall. The overlay displays the current tier, frames per second and draw calls.

Use `?capture=1` for stopped-frame comparisons. It disables idle time, automatic quality changes, the intro and animated jumps. It does not measure real interaction speed.

## Before publishing

- All changes are local on `cinematic`. The previous version is tagged `before-cinematic`. Keep private material out of Git and stage only named files. Leave the backup HTML files alone.
- Confirm the right to publish the astronaut photo, including its use in the home share image. Confirm the rating and any later JM Safe credit. Review the public copy and images for personal information. The current site omits LinkedIn and the résumé.
- **Vercel** needs the Vite build with `npm ci`, `npm run build` and output directory `dist`. Check the six routes, redirects, custom 404, social URLs and metadata before promoting anything.
- **GitHub Pages** needs its own build and upload of `dist/`. Serving the source branch as static files will break the site. For a project under `/portfolio/`, set the Vite base, adapt the root-relative image and fetch paths in JavaScript and test direct page loads, nested links and the 404 at that prefix. No hosting workflow or service setting was changed.
- Publishing is a separate decision. A push to the production branch can update the live site.
