import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { dirname, resolve } from 'node:path'
import { PerspectiveCamera, Vector2 } from 'three'
import { scenes, target, length, frame, orbitScale } from '../src/film/director.js'
import { resume, socials } from '../src/profile.js'
import { groups, path as iconPath } from '../src/film/skill-icons.js'
import { centers, path } from '../src/film/camera.js'

const home = readFileSync('index.html', 'utf8')
test('every original anchor has a unique HTML destination and a film stop', () => {
  for (const id of 'top work builds about education skills experience programs credentials milestones chess contact'.split(
    ' ',
  )) {
    assert.equal(home.split('id="' + id + '"').length, 2, id)
    assert.ok(Number.isFinite(target(id)), id)
  }
  scenes.forEach((s, i) => assert.equal(s.start, i === 0 ? 0 : scenes[i - 1].end))
  assert.equal(length, 17.5)
  assert.equal(frame(target('work') / length).project, 0)
  assert.equal(frame(16.06 / length).black, true)
  assert.equal(frame(1).arrival, 1)
})
test('the two lines take separate turns before the original dive', () => {
  assert.equal(frame(0.75 / length).first, 1)
  assert.equal(frame(1.65 / length).second, 1)
  assert.equal(target('top'), 0)
  for (let i = 0; i <= 250; i++) {
    const f = frame(i / 100 / length)
    assert.equal(f.first * f.second, 0)
    if (i <= 200) assert.equal(f.t, 0)
  }
})
test('the fall reaches shadow before the hold and contact waits for daylight', () => {
  const at = (t) => frame((t + 2) / length)
  assert.ok(at(13.969).plunge > 0.999)
  assert.equal(at(13.969).black, false)
  assert.equal(at(14.04).black, true)
  assert.equal(at(14.17).black, false)
  assert.equal(at(14.55).flash, 1)
  for (let t = 14.17; t < length - 2; t += 0.005) {
    if (at(t).daylight < 1) assert.equal(at(t).arrival, 0)
  }
})
test('Earth stays full size and in view as the arc hands off to JM Safe', () => {
  for (const aspect of [390 / 844, 820 / 1180, 1440 / 900, 2455 / 1250, 3440 / 1440]) {
    const camera = new PerspectiveCamera(45, aspect, 0.03, 140)
    const move = path(camera, aspect, aspect < 1)
    for (let i = 494; i <= 554; i++) {
      const f = frame(i / 100 / length)
      assert.equal(f.departure, 1)
      assert.equal(orbitScale(f.orbit, 0), 1)
      move({ ...f, pointer: new Vector2(), opening: 0 })
      const { x, y } = centers[0].clone().project(camera)
      assert.ok(Math.abs(x) < 1 && Math.abs(y) < 1, `Earth offscreen at ${i} for aspect ${aspect}`)
    }
  }
})
test('same camera position and aim at every sampled frame on return', () => {
  for (const aspect of [1440 / 900, 820 / 1180, 390 / 844]) {
    const camera = new PerspectiveCamera(45, aspect, 0.03, 140)
    const move = path(camera, aspect, aspect < 1)
    const at = (i) => {
      move({ ...frame(i / 512), pointer: new Vector2(), opening: 0 })
      assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
      return camera.matrixWorld.toArray()
    }
    const forward = Array.from({ length: 513 }, (_, i) => at(i))
    for (let i = 512; i >= 0; i--) assert.deepEqual(at(i), forward[i])
  }
})
test('the four case studies and public media exist', () => {
  const routes = ['jm-safe', 'cyber-compromise-simulator', 'bluewire', 'tech-your-future']
  for (const name of routes) {
    const page = 'projects/' + name + '/index.html'
    assert.ok(home.includes('href="projects/' + name + '/"'))
    assert.match(readFileSync(page, 'utf8'), /<h1>/)
  }
  const built = readFileSync('dist/index.html', 'utf8')
  assert.doesNotMatch(built, /href="[^"]*jarvis/i)
  const links = [...built.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
  const pdfLinks = links.filter((url) => /(?:resume|\.pdf)/i.test(url))
  assert.deepEqual(pdfLinks, existsSync('public' + resume) ? [resume, resume] : [])
  for (const url of links.filter((url) => /linkedin/i.test(url)))
    assert.equal(url, socials.LinkedIn)
  // Every network shows twice. Those without a link are buttons that say "coming soon".
  for (const name of Object.keys(socials))
    assert.equal(
      built.split('aria-label="' + name + (socials[name] ? ', opens' : ', coming soon')).length,
      3,
    )
  for (const url of Object.values(socials).filter(Boolean))
    assert.equal(links.filter((href) => href === url).length, 2)
  assert.doesNotMatch(home, /1300|prompt\/references|—/)
  for (const suffix of ['', '-sm']) {
    const bytes = ['suit', 'glass', 'visor-mask'].reduce(
      (n, name) => n + statSync('public/astronaut/' + name + suffix + '.webp').size,
      statSync('public/astronaut/face.webp').size +
        statSync('public/astronaut/astronaut.json').size,
    )
    assert.ok(bytes <= (suffix ? 230000 : 480000))
  }
})
test('both face photos match in size and carry no hidden data', () => {
  const read = (name) => readFileSync('public/astronaut/' + name + '.webp')
  const [open, closed] = [read('face'), read('face-closed')]
  // Bytes 24 to 29 of an extended WebP file hold its width and height.
  assert.deepEqual(open.subarray(24, 30), closed.subarray(24, 30))
  for (const file of [open, closed]) {
    assert.ok(file.length < 100000)
    assert.equal(file.includes('EXIF') || file.includes('XMP '), false)
  }
})
test('built pages have local links, media, scripts, styles and hash targets', () => {
  const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'))
  assert.equal(pages.length, 6)
  for (const name of pages) {
    const page = resolve('dist', name)
    const html = readFileSync(page, 'utf8')
    for (const [, attr, raw] of html.matchAll(
      /\b(href|src|srcset|data-full|data-full-size)="([^"]*)"/g,
    )) {
      for (const entry of attr === 'srcset' ? raw.split(',') : [raw]) {
        const url = entry.trim().split(/\s/)[0]
        assert.ok(url && url !== '#', name + ' has an empty link')
        if (/^(?:https?:|mailto:|data:|\/\/)/.test(url)) continue
        const [file, hash] = url.split('#')
        let path = file.startsWith('/')
          ? resolve('dist', '.' + file)
          : file
            ? resolve(dirname(page), file)
            : page
        if (statSync(path).isDirectory()) path = resolve(path, 'index.html')
        assert.ok(statSync(path).isFile(), name + ' → ' + url)
        if (hash)
          assert.ok(readFileSync(path, 'utf8').includes('id="' + hash + '"'), name + ' → ' + url)
      }
    }
  }
})
test('the film has a complete local texture set that needs no credit line', () => {
  for (const name of [
    'earth-day',
    'earth-clouds',
    'earth-night',
    'mars',
    'neptune',
    'saturn',
    'moon',
  ])
    for (const level of ['', '-2k', '-preview'])
      assert.ok(statSync('dist/planets/' + name + level + '.webp').size > 0)
  for (const name of [
    'saturn-ring',
    'saturn-ring-preview',
    'mercury',
    'venus',
    'jupiter',
    'uranus',
    'stars',
  ])
    assert.ok(statSync('dist/planets/' + name + '.webp').size > 0)
  // The maps are NASA, USGS and NOAA public domain work or drawn for this site.
  assert.doesNotMatch(home, /solarsystemscope|creativecommons/)
})
test('the film keeps one layout on a phone while the address bar comes and goes', () => {
  for (const file of readdirSync('src/styles')) {
    const css = readFileSync('src/styles/' + file, 'utf8')
    for (const [, query, body] of css.matchAll(/@media ([^{]+)\{([\s\S]*?)\n\}/g)) {
      const height = +query.match(/max-height: (\d+)px/)?.[1]
      if (height > 540 && !query.includes('min-aspect-ratio'))
        assert.doesNotMatch(body, /(^|\n) *\.film/, file + ' ' + query)
    }
  }
  const film = readFileSync('src/styles/film.css', 'utf8')
  assert.match(film, /\.film\.touch \.stage > canvas \{\s*height: 100lvh/)
})
test('each skill has one symbol and one color', () => {
  assert.deepEqual(Object.keys(groups), ['AI', 'Web', 'Security', 'Tools'])
  const all = Object.values(groups).flat()
  assert.equal(new Set(all.map(([name]) => name)).size, 25)
  for (const [, mark, color] of all) {
    assert.ok(iconPath(mark).length)
    assert.match(color, /^#[0-9a-f]{6}$/)
  }
})
test('production files stay within the JS budget and exclude local material', () => {
  const files = readdirSync('dist', { recursive: true })
  const js = files.filter((f) => f.endsWith('.js'))
  assert.ok(js.length > 0)
  assert.ok(js.reduce((bytes, f) => bytes + gzipSync(readFileSync('dist/' + f)).length, 0) < 260000)
  assert.ok(
    files.every(
      (f) =>
        '/' + f.replaceAll('\\', '/') === resume ||
        !/(prompt|backup|references|\.pdf|carzone|\.env)/i.test(f),
    ),
  )
})
