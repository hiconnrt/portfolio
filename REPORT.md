# JAVA · Fix round

The local branch is `cinematic`. This round starts at tag `before-fixes` (0191132). The [README](README.md) covers local runs, maintenance and fitting a future photo. The site has six HTML entries. No hosting settings were changed.

## Changes since the tag

- The sharp portrait and anchored JAVA use the supplied framing in both views. The empty one-pixel face keeps the visor closed. The mobile mask was repacked losslessly to preserve the existing phone budget.
- The two new statements are scroll-controlled in the film and remain ordinary paragraphs in Plain view.
- The five demonstrations and annotations gave way to Earth, Mars, Neptune, Saturn and the Moon. The maps are resized WebP versions from [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The linked credit is in the footer.
- JM Safe, the simulator and Bluewire use new double-resolution browser captures. The JM Safe panels show a demo and simulated controls. No real emergency or location was used. Tech Your Future retains the supplied 820-pixel image. JARVIS remains in development.
- The film uses four semantic lists with 25 skill tiles. Computer vision, Voice + gesture and React have learning rings. The longer descriptions remain in Plain view.
- The custom pointer runs only in the film with a fine mouse. The profile settings supply GitHub alone. The opening and Contact both include the reviewed résumé, with ordinary links in the built HTML.
- The film uses matching glass surfaces at the opening and return. The phone layout places controls in a more opaque lower panel.

## Privacy and release

I inspected the one-page résumé visually and read its extracted text, metadata and link annotations. It contains the approved city and email. No phone number, home address or birth date was present. On the dev server the approved URL returned a PDF. The two private PDFs at the root and the original in the prompt folder returned 404. The build includes only the approved copy.

The face photo is pending. LinkedIn, X and Instagram are omitted until real URLs are supplied. Confirm the astronaut photo's source and permission to publish, including its use in the share image. Keep original personal documents and the local review material outside the build.

## Review

Evidence for this round is local under `prompt/shots/fixes/`. Earlier benchmark results belong to the earlier design.

### Screens and interactions

Headless Chrome 159 ran the production preview on Windows. Each local sheet has ten frames, in order from the opening through the two statements, five projects, Skills and Contact.

[390 × 844](prompt/shots/fixes/review-390.jpg) · [820 × 1180](prompt/shots/fixes/review-820.jpg) · [1280 × 720](prompt/shots/fixes/review-1280.jpg) · [1440 × 900](prompt/shots/fixes/review-1440.jpg) · [2455 × 1250](prompt/shots/fixes/review-2455.jpg) · [3440 × 1440](prompt/shots/fixes/review-3440.jpg)

- The [hover sequence](prompt/shots/fixes/hover-series.jpg) samples the shoulder, glass and departure every 100 ms using Playwright's clock. I saw no orange wipe in the 23 frames. The placeholder stayed closed and out of keyboard navigation.
- The [temporary reveal](prompt/shots/fixes/reveal.jpg) used a Moon map as an unmistakable test image. Mouse enter and leave, Enter and Space, emulated taps, the landing and Plain view showed the expected changes. A swipe from the suit scrolled. The placeholder was restored in source and build and its checksum matched the original.
- I checked the skill hover, keyboard motion and tap reset, plus the cursor over GitHub, the suit, a screenshot and a skill. I checked navigation with Tab, skip, the five project controls, all four case-study links and Back. I also checked the phone menu, gallery keyboard controls and remembered view choice.
- I opened the site with JavaScript disabled, reduced motion, unavailable WebGL, data saver and low memory. The plain HTML retained the statements, project links, social links and résumé. A separate check without the reviewed file omitted the résumé buttons.
- The [contrast check](prompt/shots/fixes/contrast.txt) compared text color with the background at the same pixels with text hidden. The lowest measured ratio across the opening and Contact plates at all six sizes was 7.23 to 1. The extra [small-screen review](prompt/shots/fixes/small-screens.jpg) led to corrections for short windows and landscape phones.

### Planet lighting

I checked [the planets](prompt/shots/fixes/bodies.jpg) with the HTML overlays hidden at 1440 × 900, then [magnified the edges](prompt/shots/fixes/edges.jpg) twice. The [pixel check](prompt/shots/fixes/light.json) used the projected disc intersected with the viewport. I counted pixels with sRGB luma of at least 55 out of 255 as clearly lit. This is a visual threshold for this check.

| Planet | Lit area |
| --- | ---: |
| Earth | 77.12% |
| Mars | 57.26% |
| Neptune | 52.71% |
| Saturn | 73.12% |
| Moon | 45.29% |

JARVIS had 391,032 pixels inside the visible lunar disc. The project stops contain no demonstration geometry or annotations. The simulator's network diagram belongs to the HTML screenshot.

### Performance and scope

Chrome reported hardware rendering via ANGLE Direct3D 11 on an NVIDIA GeForce RTX 5060 with an Intel Core Ultra 5 225F. The [1280 × 720 test](prompt/shots/fixes/speed.json) averaged about 180 animation frames per second at the opening, Earth, Skills and black hole. At 2455 × 1250, a [20-second automatic scroll down and back](prompt/shots/fixes/drive.json) averaged 166 fps. The 95th percentile frame interval was 5.9 ms. Some frames took longer during scene changes. Staggering map uploads reduced the longest observed interval in these two runs from 295 to 128 ms. These are browser animation timings on this PC.

Physical phones, other browsers, other graphics hardware and fitting the owner's actual photo were not tested. The production site was left alone.

### Build and navigation checks

The production build and all nine Node tests passed. Combined gzip size of the generated JavaScript was 220,047 bytes. [Browser checks](prompt/shots/fixes/verify.txt) found no missing local files or console errors across the six pages. Phone, tablet and desktop layout checks also covered short windows and landscape orientation.

I compared 34 [scroll positions](prompt/shots/fixes/flight.jpg) on the way down and back with time and pointer motion frozen. The camera retraced its path. [Pixel differences](prompt/shots/fixes/reverse.json) greater than one channel level appeared inside the tilted Bluewire and Tech Your Future images. A [separate check](prompt/shots/fixes/match.json) confirmed identical sources, dimensions and coordinates on both passes. The pictures showed slight differences in how their detail was rendered, with no position jump.
