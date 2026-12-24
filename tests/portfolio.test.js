import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { dirname, resolve } from 'node:path'
import { PerspectiveCamera, Vector2 } from 'three'
import { scenes, target, length, frame } from '../src/film/director.js'
import { resume, socials } from '../src/profile.js'
import { groups, path as iconPath } from '../src/film/skill-icons.js'
import { path } from '../src/film/camera.js'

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
  for (const url of Object.values(socials).filter(Boolean))
    assert.equal(links.filter((href) => href === url).length, 2)
  assert.doesNotMatch(home, /1300|prompt\/references|—/)
  for (const suffix of ['', '-sm']) {
    const bytes = ['suit', 'glass', 'visor-mask'].reduce(
      (n, name) => n + statSync('public/astronaut/' + name + suffix + '.webp').size,
      statSync('public/astronaut/face.webp').size +
        statSync('public/astronaut/astronaut.json').size,
    )
    assert.ok(bytes <= (suffix ? 120000 : 380000))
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
test('the film has a complete local texture set and credits', () => {
  const maps = [
    'earth-day',
    'earth-clouds',
    'earth-night',
    'mars',
    'neptune',
    'saturn',
    'saturn-ring',
    'moon',
  ]
  for (const name of maps) {
    const levels = ['', '-preview']
    if (!['earth-clouds', 'neptune', 'saturn-ring'].includes(name)) levels.push('-2k')
    for (const level of levels)
      assert.ok(statSync('dist/planets/' + name + level + '.webp').size > 0)
  }
  assert.ok(statSync('dist/planets/stars.webp').isFile())
  assert.match(home, /solarsystemscope\.com\/textures\//)
  assert.match(home, /creativecommons\.org\/licenses\/by\/4\.0\//)
})
test('each skill has one symbol and only the three learning tiles are flagged', () => {
  assert.deepEqual(Object.keys(groups), ['AI', 'Web', 'Security', 'Tools'])
  const all = Object.values(groups).flat()
  assert.equal(new Set(all.map(([name]) => name)).size, 25)
  for (const [, mark] of all) assert.ok(iconPath(mark).length)
  assert.deepEqual(
    all.filter(([, , learning]) => learning).map(([name]) => name),
    ['Computer vision', 'Voice + gesture', 'React'],
  )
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
