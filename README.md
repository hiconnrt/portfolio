# Javokhir Uktamov (JAVA): portfolio

A personal site in plain HTML, CSS and JavaScript. There is no build step, no framework and
no library. Fonts are stored in the project, so visitors' browsers contact no other site
until they click a link.

Live: https://portfolio-five-gamma-rzy6zwyssn.vercel.app/

## See it on your computer

Open `index.html` in a browser. Everything works straight from the folder, including the
project pages.

## What is where

| Path | What it is |
|---|---|
| `index.html` | The homepage |
| `projects/<name>/index.html` | One full page per project |
| `404.html` | Shown for addresses that do not exist |
| `assets/css/tokens.css` | Every color, text size, space and animation length |
| `assets/css/base.css`, `nav.css`, `viewer.css` | Shared by all pages: basics, top menu, picture viewer |
| `assets/css/home.css`, `case.css` | Homepage only; project pages and 404 only |
| `assets/js/data.js` | LinkedIn and resume links |
| `assets/js/core.js`, `nav.js`, `viewer.js` | Shared: helpers, menu and theme, picture viewer |
| `assets/js/projects.js`, `pixels.js` | Homepage only: project list, opening effect |
| `assets/og/` | The pictures shown when a page is shared, 1200 x 630 |
| `sitemap.xml`, `robots.txt` | For search engines |

## Change something

**Text.** It is all written directly in the HTML files. Find the sentence and edit it.

**LinkedIn or resume.** Fill in the address in `assets/js/data.js`. The button stays hidden
while its value is empty. Everything in this repository is public, so use a resume without a
phone number or home address.

**Email address.** Search all HTML files for `mailto:`. It is in `index.html` and on every
project page.

**A program or event.** In `index.html`, under `EXPERIENCE`, copy an
`<article class="prog">` block.

**A certificate.** In `index.html`, under `CREDENTIALS`, copy a `<figure class="cert">` block
and put the picture in `assets/certificates/`. `data-full` is the large version the viewer opens.

**A picture.** Save it as WebP, about 1200 pixels wide, with a 640 pixel copy for phones. Set
`width` and `height` to the real size so the page does not jump while loading, and describe the
picture in `alt`. Check screenshots for names, locations and keys first.

**The featured picture.** The opening effect starts from a tiny copy of it, stored in
`index.html` as `--px`. After changing the picture, make a new one (needs `pip install pillow`):

```python
import base64, io
from PIL import Image
im = Image.open('assets/projects/jm-safe/jm-safe-emergency.webp').convert('RGB')
out = io.BytesIO()
im.resize((24, round(24 * im.height / im.width))).save(out, 'WEBP', quality=60)
print('url(data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode() + ')')
```

**The site's address.** It is written in full in `index.html`, each `projects/*/index.html`,
`sitemap.xml` and `robots.txt`. Replace it in all of them.

## Add a project

1. Copy a folder in `projects/`, for example `projects/bluewire/`, and give it a new name in
   lowercase with dashes.
2. In the new `index.html`, change the text, links and pictures. In the `<head>`, change the
   title, the description, every address that contains the old name, and the
   `application/ld+json` block.
3. Put its pictures in `assets/projects/<name>/` and a 1200 x 630 JPG in `assets/og/`.
4. At the bottom of the page, set the previous and next project. Do the same on the two
   neighbors, so the links still go round in a circle.
5. In `index.html`, copy an `<li class="proj">` block and change it. Only the first project in
   the list has the class `is-active`.
6. Add the page to `sitemap.xml` and to the list in `404.html`.

The picture viewer, page transitions, theme and menu work on the new page without extra code.

## How the motion works

- **Opening effect** (`pixels.js`): the featured picture appears from large pixels in 0.8
  seconds, once per visit. If the script does not load, the cover goes away by itself.
- **Between pages** (`base.css`, `core.js`): a project's picture moves into its page, using the
  browser's own View Transitions. Browsers without them just open the page.
- **On scroll** (`core.js`): sections fade in once.

All of it is off for visitors who ask their device for less motion. Without JavaScript, every
page still shows its text, pictures and links.

## Before publishing

- Open the homepage and any page you changed, in light and dark, and at phone width.
- Click every link you added.
- Go through the page with only the Tab, Enter and Escape keys.
- Look at `git status` and add files by name. Do not use `git add .`: private files may be in
  the folder.

## Publishing

The site is published from the `main` branch. A push to `main` updates Vercel, and the copy on
GitHub Pages, within a few minutes. To check a change first, push it to another branch: Vercel
builds a separate preview for it.

To go back to an earlier version, use `git revert` and push, or choose an older deployment in
Vercel and promote it.

## Licenses

The fonts are Space Grotesk, Inter and JetBrains Mono, under the SIL Open Font License. The
license texts are in `assets/fonts/`.
