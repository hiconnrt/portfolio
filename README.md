# JAVA · One Shot

Javokhir Uktamov’s portfolio opens in a bright studio with JAVA behind the helmet. Two scroll lines set up the dive through the visor into five project stops. The camera passes Skills, Experience and the black hole before returning to the astronaut and contact details.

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

Open [the built site](http://127.0.0.1:4174/). The tests read `dist/`, so rebuild after edits. See [the review report](REPORT.md) for timing, measurements and limitations. Local screenshots in `prompt/shots/polish/` stay out of Git and the build.

## Try the film

Move across the astronaut to bring the suit closer. Move over the glass to wipe it clear. Until the photo is ready, JAVA made of dots waits behind it. **View my work** jumps straight to the first project. Use Tab to reach the links, the dots to jump to a scene and Escape to close a picture or menu. Use **Plain view** to read everything as a regular page. The browser remembers that choice. Without JavaScript, the text, images and ordinary links are already in the HTML.

### How scrolling works

Scroll progress maps to 17.5 screens of animation, compressed into 12.4 screens on phones. The first two units move the astronaut and alternate two lines of text. Subtracting these units gives the original flight time for the dive, orbit and return. Camera position and text follow the scroll in both directions. Slow planet rotation and mouse response run independently.

One Three.js renderer draws the same world into a texture for the glass and then fills the screen with it. The black hole follows curved rays through a rotating disc and samples the scene behind it. The camera falls into shadow, holds there for a fifth of a screen and returns through a widening ring. The opening and closing portraits use one set of layers.

| Scroll position | What to look for                          |
| --------------- | ----------------------------------------- |
| 0 to 2          | Suit, links and alternating statements    |
| 2 to 5          | Dive and About                            |
| 5 to 11         | Earth, Mars, Neptune, Saturn and the Moon |
| 11 to 12.5      | Four rows of skills                       |
| 12.5 to 14.5    | Programs, project links and credentials   |
| 14.5 to 16.5    | Chess and boxing, shadow and light        |
| 16.5 to 17.5    | Contact and back to top                   |

The project rail jumps between stops. Each screenshot opens its case study. The last stop, JARVIS, is in development. Focus a skill tile, hover it or tap it to see it take more of its row.

### Profile links

Edit [src/profile.js](src/profile.js) and rebuild. An icon with an empty address still shows and says "Soon". The HTML plugin emits the social icons and includes both résumé buttons only when the approved file exists. Only the reviewed PDF in `public/assets/resume/` belongs in the build. Keep personal originals outside `public/` and review the text, annotations and metadata before any replacement.

### Put your face in the helmet in five steps

1. Take a straight-on head-and-shoulders picture at least 1,500 pixels tall. Keep your eyes level. Use a plain background and soft light from the front and slightly above. Avoid a hat and glare on glasses.
2. Cut out the head and shoulders on transparency, remove personal metadata and export as WebP. Replace [public/astronaut/face.webp](public/astronaut/face.webp) and set `standIn` to `false` in [public/astronaut/astronaut.json](public/astronaut/astronaut.json). While it is `true`, the visor stays closed at the end of the film and the control stays out of keyboard navigation. Keep the original photograph private.
3. Run `npm run dev` and open [the local fitting screen](http://localhost:5173/?tune=1) on the port Vite prints. The controls require WebGL 2 and a loopback hostname. The visor opens for fitting.
4. Adjust **x**, **y**, **scale** and **rotation**. Aim for eyes just above center, a head about 70% of the glass width and the chin behind the lower rim. Adjust **brightness**, **contrast** and **warmth** to match the suit and the reflected light.
5. Choose **Copy JSON**, paste into [public/astronaut/astronaut.json](public/astronaut/astronaut.json) and save. Reload without the query. Check the opening, hover, landing and Plain view on desktop and phone. Rebuild and check the image budgets again.

With a photo in place, move over the glass or toggle **Show my face** with a tap, Enter or Space. The photo appears automatically at the end of the film.

The fitting screen changes the preview in memory. It never uploads the picture or writes settings to disk. Any picture put in `public/` becomes publicly downloadable if the site is published.

## Where to make changes

| File                                              | Purpose                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `index.html`, `projects/*/index.html`, `404.html` | Copy, links, image alternatives and metadata for all six pages                 |
| `src/main.js`, `src/ui.js`                        | View choice, capability checks, menu, clipboard and image viewer               |
| `src/film/director.js`, `camera.js`, `stage.js`   | Scene timing, anchor stops, camera curves, rendering and quality               |
| `src/film/scenes/`, `src/film/shaders/`           | Textured planets, skills, trajectory, glass, black hole and light              |
| `src/film/skill-icons.js`                         | Tile names, colors and local Simple Icons paths                                |
| `src/astronaut/`, `public/astronaut/`             | Portrait interactions, tuning, aligned WebP layers and settings                |
| `src/styles/`                                     | Shared tokens, Plain view, film, portrait, project pages and responsive styles |
| `public/assets/`                                  | Public media, icons, font files, licenses and social images                    |
| `vite.config.js`                                  | Six build entries and bundling settings                                        |

Vite 8 builds the HTML pages and bundles the imports. Three.js 0.188 supplies the camera, meshes and shader passes. GSAP 3.15 includes ScrollTrigger for scroll progress. Lenis 1.3.32 smooths wheel input on the same GSAP ticker. Touch keeps native scrolling. Mona Sans from Fontsource is served locally under its [SIL Open Font License](public/assets/fonts/OFL-Mona.txt).

For a new project, keep the homepage, its planet and rail entry, the detail page, neighboring project links, the 404 list, build entries, social preview, sitemap and tests in sync. Keep contact text and mail links consistent across the pages.

The planet maps need no credit line on the site. Earth and its city lights come from NASA (Blue Marble, Earth at Night 2012), the clouds from NOAA satellite data, the Moon from the NASA CGI Moon Kit, Mars and Mercury from USGS mosaics. Venus, Jupiter, Saturn, its rings, Uranus, Neptune and the stars were drawn for this site. Only small maps load after the opening appears. Larger maps are reserved for the current and next project. Phones use up to 2048 pixels. The brand paths come from Simple Icons, with the supplied LinkedIn path and custom symbols for unbranded skills.

## Device check

Open [the performance overlay](http://127.0.0.1:4174/?stats=1) on the computer. For a physical phone, use the same query on a trusted local server serving only the built `dist/` files. Loopback on a phone points to the phone itself. Scroll slowly, reverse, then repeat the orbit and black hole. Watch for sustained drops, jerky input, a jump at the glass or a draw count that keeps climbing on each return to the same view. The count should change between scenes. The film reduces multisampling, switches to smaller maps and then reduces rendering quality on slower devices. The pixel ratio stays at or above one. The overlay displays the current tier, frames per second and draw calls.

Use `?capture=1` for stopped-frame comparisons. It disables idle time, automatic quality changes, the intro and animated jumps. It does not measure real interaction speed.

## Before publishing

- All changes are local on `cinematic`. The previous version is tagged `before-polish`. Keep private material out of Git and stage only named files. Leave the backup HTML files alone.
- Confirm the right to publish the astronaut photo, including its use in the home share image. Confirm the rating and any later JM Safe credit. Review the public copy and images for personal information. GitHub and Instagram have supplied URLs. LinkedIn and X show "Soon" until their links are added. The reviewed résumé is included.
- **Vercel** needs the Vite build with `npm ci`, `npm run build` and output directory `dist`. Check the six routes, redirects, custom 404, social URLs and metadata before promoting anything.
- **GitHub Pages** needs its own build and upload of `dist/`. Serving the source branch as static files will break the site. For a project under `/portfolio/`, set the Vite base, adapt the root-relative image and fetch paths in JavaScript and test direct page loads, nested links and the 404 at that prefix. No hosting workflow or service setting was changed.
- Publishing is a separate decision. A push to the production branch can update the live site.
