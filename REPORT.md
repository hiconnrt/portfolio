# One Shot · Local review

The build is on `cinematic`. The starting point is `before-cinematic` at `816ae26`. No push, merge, deployment or hosting change was made. See the [README](README.md) for local commands, the three-sentence direction, scroll explanation, device checks, five photo steps and release checklist.

## What to look at

Each sheet reads left to right, then down. The 16 frames are equally spaced, so the white frame catches the flash and some short stops fall between samples. The screenshots and local test utilities live in the ignored `prompt/` folder.

| Review | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Phase 3, camera | [1440](prompt/shots/gray-1440.jpg) | [820](prompt/shots/gray-820.jpg) | [390](prompt/shots/gray-390.jpg) |
| Phase 5, orbit | [1440](prompt/shots/orbit-1440.jpg) | [820](prompt/shots/orbit-820.jpg) | [390](prompt/shots/orbit-390.jpg) |
| Phase 7, full route | [1440](prompt/shots/full-1440.jpg) | [820](prompt/shots/full-820.jpg) | [390](prompt/shots/full-390.jpg) |
| Phase 9, second review | [1440](prompt/shots/review-1440.jpg) | [820](prompt/shots/review-820.jpg) | [390](prompt/shots/review-390.jpg) |
| Final | [1440 × 900](prompt/shots/final-1440.jpg) | [820 × 1180](prompt/shots/final-820.jpg) | [390 × 844](prompt/shots/final-390.jpg) |

[Original desktop](prompt/shots/before-1440.jpg) · [Original phone](prompt/shots/before-390.jpg) · [Light edge](prompt/shots/edge-suit.jpg) · [Dark edge](prompt/shots/edge-void.jpg) · [Pointer wipe](prompt/shots/wipe-2.jpg) · [Emulated touch wipe](prompt/shots/touch-drag.jpg) · [Landing](prompt/shots/final-390-15.jpg) · [Transitions at closer intervals](prompt/shots/transitions.jpg)

## What came back

- From `bf5ed56:index.html` came the three counter-rotating rings, moving light, technology icons, particle JAVA and loading indicator. The new loader counts completed layout, font and portrait jobs with a 2.3-second cutoff and input skip.
- The August experiment at `b80275b1` informed the device checks, pause, cleanup and lost-context handling. Local copies of both earlier versions are in `prompt/recovered/`.
- The backup shader supplied noise functions for dust, planet surfaces and disc streaks. The backup files were left alone.
- The four former exhibits became scroll demonstrations. The simulator uses the saved 40-computer run, including the ten patched machines. The counts at steps 0 through 8 are 1, 7, 11, 15, 20, 26, 34, 37 and 40. Patching lowers the odds. In this particular recording even the patched machines eventually get hit. The study itself used 100 computers and 240 runs.

## Content changes against the tag

1. Put the name and role beside the suit. Moved the longer introduction to About and retained the school, class year, Brooklyn, three languages and internship interests. Added the CS4CS scholarship and class-year labels. Moved GitHub to Contact.
2. Replaced the old exhibit tabs, Play button, duplicated project descriptions and block-height legend with the orbit and step captions. Added the Work shortcut, scene navigation, view switch, visor button, small-screen About dialog, full skills list, email copy confirmation and footer navigation. The film and Plain view share the main HTML.
3. Kept JM Safe’s demo warning, simulated dashboard note, local video storage, solo first version and AI Builder Day credit. Its ring represents 30-second clips. Later collaboration and challenge details are withheld until cleared for publication.
4. Added the simulator team of three and Javokhir’s materials and methods and conclusions credit on both pages. The network key distinguishes hits and patches. The recording is distinct from the research result and the screenshot of the 100-computer network.
5. Retained the Bluewire class team, four pages, 19 products and Quick View. Retained Tech Your Future’s five students, joint prompt work and two pitch parts. Its four illustrated matches are an example. Shortened the JARVIS sentence and left it in development without a destination.
6. Reorganized the existing capabilities as an interactive selection and a complete HTML list with learning labels. Grouped the three programs and credentials along one path. Kept dates, school names, scholarship, stipend, team sizes, project links and verification. The Great Learning course is explicitly separate from AI Builder Day.
7. Promoted the first-exchange line to a heading, condensed the chess and boxing paragraph and used the requested provisional FIDE rating of 1386 in place of 1300. Kept the invitation, email and GitHub. Added “Photo coming soon” beside the placeholder. No new identity, résumé, LinkedIn, CarZone or JARVIS page was supplied or linked.
8. Updated navigation, page styling, site icons and five social images. Compared normalized main text against Git. JM Safe, Bluewire and Tech Your Future match their predecessors. The simulator matches after accounting for the team and role edits. The 404 keeps recovery links to the homepage, contact and all four projects.

## Verification

Tested against the Vite production preview in headless Chrome with Playwright. Playwright, Sharp, Lighthouse and Prettier were local development aids under `prompt/` and are absent from the shipped site.

| Check | Result |
| --- | --- |
| Production and Node tests | Build passed. Seven tests passed, covering anchors, camera reversal, the fall and return, simulation, pages, local resources and budgets. |
| Phone Lighthouse | Performance **85**, Accessibility **100**, Best Practices **100**, SEO **100**. LCP 1.28 s, blocking time 592 ms, layout shift below 0.001. [Local JSON](prompt/shots/lighthouse.json) |
| Size | All emitted JS gzipped individually totals 211,625 bytes. Portrait layers, settings and placeholder total 190,392 bytes desktop and 88,358 phone. Desktop resource timing was 566,332 bytes. Phone Lighthouse reported 624,053 bytes. Both first loads are within budget in these runs. |
| Routes and widths | All six pages had working local targets and no console errors or warnings. Twelve widths from 320 to 2560 in reduced motion and seven film viewports showed no page-level sideways scrolling. A resize at 5.81 kept that position. At 320 × 640 some panels scroll vertically. |
| Navigation | Work took one click. Opening JM Safe and going Back returned to 3.70. The first Tab reached Skip to projects and Enter focused the first project. Tab traversed the four projects and the three credential panels. Also checked reverse tabbing, arc jump, End, phone menu, skills selection, viewer arrows, Escape, focus return, email copy and saved view preference. |
| Inputs and recovery | Pointer wipe and close, keyboard reveal, emulated taps and horizontal wipe passed. A vertical swipe starting on the visor scrolled the page. The seven tuning controls and Copy JSON were exercised with the placeholder. A forced WebGL loss returned to readable HTML and the film restarted on request after restoration. |
| Transition check | Closer sampling exposed a strip of disc at the edge of the shadow and an early footer. After correcting the push into the shadow and delaying the text, every RGB channel measured zero at 13.91, 13.96 and 14.04 at widths of 390, 820, 1440 and 2560. Contact stays hidden until the daylight layer has cleared. [Measurements](prompt/shots/shadow.txt) |
| Fallback | The homepage showed the project links without a canvas with JavaScript off, reduced motion, blocked WebGL 2, data saver or simulated 2 GB memory. |
| Contrast | Compared text with a second rendering that hid the text, at 32 scroll positions including transitions. The lowest sampled ratios were 4.59 to 1 across 606 desktop text runs and 5.08 to 1 across 509 phone runs. This samples HTML text, excluding decorative and shader lettering. |
| Links and privacy | All eight external web destinations responded, including Poe with a normal GET. No email was sent. Checked the build for private paths and public images for EXIF, IPTC and XMP. References, backups, PDFs and CarZone are outside the build. |
| Exact reversal | **Strict pixel comparison failed.** Camera matrices matched in both directions at 513 positions in each of three aspect ratios. With ambient motion frozen at 820 × 1180, 10 of 16 frame pairs matched exactly. Six differed by at most one level out of 255, with at most 15 differing color samples out of 2,902,800 in a frame on the final run. Counts varied across runs. No visible position change was apparent. |

[Browser checks](prompt/shots/qa-final.txt) · [Keyboard](prompt/shots/tab.txt) · [Touch and context](prompt/shots/interaction.txt) · [Device checks](prompt/shots/extra.txt) · [Contrast](prompt/shots/contrast-final.txt)

**Not tested** on physical phones, real GPU performance, Firefox, Safari, screen readers, every possible focus path, a real face, a permanent device failure or either production host. No claim about hardware frame rate. Actual phone behavior, especially during the visor dive and disc, still needs a device check.

## Two visual reviews

Scores run from 1 to 5 in the order composition, depth, readability, transition and originality. A 5 for originality means the scene feels specific to this portfolio. These are judgments from the sheets and individual frames.

| Scene | First review | Second review |
| --- | --- | --- |
| Suit | **4 / 4 / 4 / 4 / 5**. The crop carries the name well, though a cold visit can obscure the first wipe. | **5 / 4 / 4 / 4 / 5**. The word and corners frame the helmet well, with little spare space for labels on a phone. |
| Visor | **4 / 4 / 3 / 4 / 5**. The curved rim sells the dive but the small lens competes with planets on the far side. | **4 / 4 / 4 / 4 / 5**. Moving the distant disc aside makes the world easier to follow, while the small source image still limits rim detail. |
| Orbit | **3 / 5 / 3 / 3 / 5**. Outer moons crowd the phone edges and the readout gets too close to the panel. | **4 / 5 / 4 / 4 / 5**. The separated planet and panel read faster, although near-edge moons and the network key still need care. |
| Constellation | **3 / 2 / 3 / 3 / 4**. A foreground planet interrupts the dim links between tools and projects. | **4 / 3 / 4 / 3 / 4**. The selected lines and full list clarify the connections, though the map remains flatter than the orbit. |
| Trajectory | **2 / 2 / 2 / 3 / 3**. The narrow certificate and divided body leave much of the frame underused. | **4 / 3 / 4 / 4 / 4**. Larger documents and an advancing light give the programs a path, with small print available in the viewer. |
| Event horizon | **4 / 5 / 2 / 4 / 5**. The lens is strong but the brightest streak can swallow part of the title. | **4 / 5 / 4 / 5 / 5**. The title has a darker reading area, with the outer letters still close to the disc during the stretch. |
| Landing | **3 / 3 / 3 / 4 / 4**. The phone contact block crowds the visor and the placeholder limits the payoff. | **4 / 4 / 4 / 4 / 4**. Raising the face makes space for the address, though the phone caption risks clipping. |

After round one, the main fixes were the certificate layout, skills legibility and title backing, plus phone orbit spacing. After round two, the title and persistent navigation received a contrast pass, the landing caption was unclipped and the simulator gained a key and a keyboard route through adjacent panels. The final sheets include those changes.

## Remaining decisions

The astronaut is a hand-traced, enlarged photograph. Its source resolution limits close detail and permission to publish it is unconfirmed. The skills and program overlays use HTML and SVG, so the moon-to-star transition is a visual handoff between layers. The borrowed reference images stay private. Confirm the rating, image rights and any later JM Safe credit. Supply a face and a public-safe résumé when ready. Vercel needs to build the site and GitHub Pages needs a separate built artifact with correct subpath handling. Neither service has been changed.
