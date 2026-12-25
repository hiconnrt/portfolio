import {
  Group,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  RingGeometry,
  Vector3,
  Quaternion,
  Matrix4,
  Euler,
  DoubleSide,
  BackSide,
  AdditiveBlending,
  TextureLoader,
  SRGBColorSpace,
} from 'three'
import { centers, lookout, stops } from '../camera'
import { ease, orbitScale } from '../director'
import planet from '../shaders/planet.glsl?raw'

const maps = [
  ['earth-day', 'earth-night', 'earth-clouds'],
  ['mars'],
  ['neptune'],
  ['saturn', 'saturn-ring'],
  ['moon'],
]
// Extra planets for the view. They are scenery, not projects, and need one small map each.
const extras = ['mercury', 'venus', 'jupiter', 'uranus']
const glows = [
  [0, 0, 0],
  [0.42, 0.3, 0.13],
  [0.24, 0.17, 0.1],
  [0.2, 0.5, 0.56],
]
// The whole solar system on one arc: [across, up, diameter], measured in screen heights.
const arc = {
  mercury: [-0.8, 0.13, 0.045],
  venus: [-0.685, 0.07, 0.08],
  0: [-0.515, 0.005, 0.138],
  4: [-0.412, 0.092, 0.036],
  1: [-0.33, -0.035, 0.076],
  jupiter: [-0.095, -0.05, 0.3],
  3: [0.31, -0.012, 0.186],
  uranus: [0.615, 0.062, 0.116],
  2: [0.785, 0.135, 0.108],
}
// Small and far away behind a project: [stop, planet, across, up, diameter].
// "Across" is a share of the screen width from the middle.
const far = [
  [0, 'venus', -0.385, 0.29, 0.062],
  [0, 'mercury', -0.3, 0.335, 0.026],
  [1, 'jupiter', 0.36, 0.3, 0.1],
  [2, 'uranus', -0.36, 0.305, 0.082],
  [3, 'venus', 0.4, 0.31, 0.05],
]
const colors = [
  [0.14, 0.42, 1],
  [0.55, 0.25, 0.09],
  [0.22, 0.47, 1],
  [0.45, 0.35, 0.19],
  [0, 0, 0],
]
const vertexShader = `
 varying vec2 coord;
 varying vec3 n,v;
 void main(){
   coord=uv;
   n=normalMatrix*normal;
   vec4 p=modelViewMatrix*vec4(position,1.);
   v=-p.xyz;
   gl_Position=projectionMatrix*p;
 }`

// Keep the small reflection maps. Retain full resolution only for the two
// stops nearest the current reading position, even after a menu jump.
function images(kit) {
  const loader = new TextureLoader(),
    cache = new Map()
  let wanted = new Set(),
    disposed = false,
    started = false
  const path = (name, level) =>
    name +
    (level === 'preview' ? '-preview' : level === '2k' && name !== 'saturn-ring' ? '-2k' : '')
  const small = () => new Set([...maps.flat().map((n) => path(n, 'preview')), ...extras])
  // Decode off the rendering path. Stagger the large GPU uploads and drop
  // stale requests if a menu jump or reversal changes the selected pair.
  const uploads = []
  function upload() {
    const [key, entry] = uploads.shift()
    if (!disposed && cache.get(key) === entry) {
      kit.renderer.initTexture(entry.texture)
      entry.ready = true
      kit.invalidate()
    }
    if (uploads.length) requestAnimationFrame(upload)
  }
  async function fetchMap(key) {
    if (cache.has(key)) return
    const entry = { ready: false, texture: null }
    cache.set(key, entry)
    let tex
    try {
      tex = await loader.loadAsync('/planets/' + key + '.webp')
      if (kit.touch || !key.endsWith('-preview')) {
        try {
          const bitmap = await createImageBitmap(tex.image, {
            imageOrientation: 'flipY',
            premultiplyAlpha: 'none',
            colorSpaceConversion: 'none',
          })
          tex.image = bitmap
          tex.flipY = false
          tex.addEventListener('dispose', () => bitmap.close())
        } catch {
          await tex.image.decode()
        }
      }
    } catch {
      tex?.dispose()
      if (cache.get(key) === entry) cache.delete(key)
      return
    }
    if (disposed || cache.get(key) !== entry) {
      tex.dispose()
      return
    }
    tex.anisotropy = kit.touch ? 4 : 16
    if (!key.startsWith('earth-clouds')) tex.colorSpace = SRGBColorSpace
    entry.texture = tex
    if (key.endsWith('-preview') && !kit.touch) {
      entry.ready = true
      kit.invalidate()
    } else if (uploads.push([key, entry]) === 1) requestAnimationFrame(upload)
  }
  const begin = () => {
    if (disposed) return
    started = true
    wanted = small()
    wanted.forEach(fetchMap)
    kit.invalidate()
  }
  // Wait for the ordinary portrait to paint and for the loader to clear.
  const afterPaint = () => {
    if (disposed) return
    if (document.documentElement.classList.contains('loading')) requestAnimationFrame(afterPaint)
    else requestAnimationFrame(begin)
  }
  requestAnimationFrame(afterPaint)
  let previous = ''
  return {
    update(f) {
      if (!started) return
      // Warm the first maps while About is still, before Earth starts moving.
      // A phone fetches them during the first scene, so none of it lands in the middle of a scroll.
      const first = (kit.touch || f.t >= 2.12) && f.t < 9.36 ? f.project : -1
      const level = kit.compact || kit.smallMaps ? '2k' : 'full'
      const state = first + level
      if (state === previous) return
      previous = state
      wanted = small()
      if (first >= 0)
        for (const name of maps.slice(first, first + 2).flat()) wanted.add(path(name, level))
      for (const [key, entry] of cache)
        if (!wanted.has(key)) {
          entry.texture?.dispose()
          cache.delete(key)
        }
      wanted.forEach(fetchMap)
    },
    get(name) {
      const drawn = (entry) => (entry?.ready || !kit.touch ? entry?.texture : null)
      if (extras.includes(name)) return drawn(cache.get(name))
      const full = cache.get(path(name, kit.compact || kit.smallMaps ? '2k' : 'full'))
      return full?.ready ? full.texture : drawn(cache.get(path(name, 'preview')))
    },
    dispose() {
      disposed = true
      cache.forEach((entry) => entry.texture?.dispose())
      cache.clear()
    },
  }
}
function ring(parent) {
  const geo = new RingGeometry(1.22, 2.25, 320)
  const { position, uv } = geo.attributes
  const p = new Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    uv.setXY(i, (p.length() - 1.22) / 1.03, 0.5)
  }
  const material = new ShaderMaterial({
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { bands: { value: null } },
    vertexShader,
    fragmentShader: `uniform sampler2D bands;varying vec2 coord;
  void main(){
   vec4 ring=texture2D(bands,coord);
   gl_FragColor=sRGBTransferOETF(vec4(ring.rgb*vec3(.72,.57,.39),ring.a));
  }`,
  })
  const mesh = new Mesh(geo, material)
  mesh.rotation.x = -Math.PI / 2 + 0.02
  parent.add(mesh)
  return mesh
}
function world(kit, geometry, kind, sun, glow, relief = 0) {
  const holder = new Group(),
    group = new Group()
  holder.add(group)
  const uniforms = {
    surfaceMap: { value: null },
    cities: { value: null },
    clouds: { value: null },
    kind: { value: kind },
    sunlight: { value: new Vector3(...sun).normalize() },
    air: { value: new Vector3(...glow) },
    relief: { value: relief },
  }
  const body = new Mesh(
    geometry,
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader: planet }),
  )
  group.add(body)
  if (glow.some(Boolean)) {
    const air = new Mesh(
      geometry,
      new ShaderMaterial({
        vertexShader,
        uniforms,
        side: BackSide,
        depthWrite: false,
        transparent: true,
        blending: AdditiveBlending,
        fragmentShader: `uniform vec3 sunlight,air; varying vec3 n,v;
      void main(){
       float rim=pow(clamp(-dot(normalize(n),normalize(v))*4.75,0.,1.),2.);
       float sun=smoothstep(-.25,.7,dot(normalize(n),sunlight));
       gl_FragColor=vec4(air*rim*(sun+.035)*.67,1.);
      }`,
      }),
    )
    air.scale.setScalar(1.018)
    group.add(air)
  }
  kit.scene.add(holder)
  return { holder, group, body, uniforms }
}
// A lens stretches a ball near the edge of the picture and shows more of its side.
// Undo both, so every planet looks as it would in the middle. `amount` fades the effect.
const across = new Vector3(),
  toward = new Vector3(),
  side = new Vector3(),
  basis = new Matrix4(),
  turn = new Quaternion(),
  tilt = new Quaternion(),
  angles = new Euler()
function flatten({ holder, group }, eye, ahead, rotation, amount = 1) {
  toward.copy(holder.position).sub(eye)
  const depth = toward.dot(ahead)
  turn.setFromUnitVectors(ahead, side.copy(toward).normalize())
  turn.slerp(new Quaternion(), 1 - amount)
  across.copy(toward).addScaledVector(ahead, -depth)
  const off = across.length()
  if (off < 1e-5) across.set(1, 0, 0)
  else across.divideScalar(off)
  toward.copy(ahead).negate()
  side.crossVectors(toward, across)
  holder.quaternion.setFromRotationMatrix(basis.makeBasis(across, side, toward))
  const squash = 1 + (depth / Math.hypot(depth, off) - 1) * amount
  holder.scale.set(squash, 1, squash)
  tilt.setFromEuler(angles.set(...rotation, 'ZXY'))
  group.quaternion.copy(holder.quaternion).invert().multiply(turn).multiply(tilt)
}
const forward = new Vector3(0, 0, -1)
const half = Math.tan(Math.PI / 8)
const reach = 12
export function build(kit) {
  const library = images(kit)
  // A phone shows a planet about 230 points across, where fewer sides look just as round.
  const smooth = kit.touch ? new SphereGeometry(1, 112, 72) : new SphereGeometry(1, 224, 144)
  const round = kit.touch ? new SphereGeometry(1, 48, 32) : new SphereGeometry(1, 96, 64)
  const worlds = centers.map((center, i) => {
    const sun = [i % 2 ? -0.75 : 0.75, 0.62, i === 4 ? 0.26 : 0.42]
    const w = world(kit, smooth, i, sun, colors[i], i === 1 ? 0.005 : i === 4 ? 0.00145 : 0)
    return {
      ...w,
      center,
      sun: w.uniforms.sunlight.value.clone(),
      bands: i === 3 ? ring(w.group) : null,
    }
  })
  const scenery = extras.map((name, i) => ({
    name,
    ...world(kit, round, 9, [0.75, 0.62, 0.5], glows[i]),
  }))
  // JARVIS is the Moon, so its sky gets a small Earth.
  const earthrise = world(kit, round, 0, [0.75, 0.62, 0.42], colors[0])
  const everything = [...worlds, ...scenery, earthrise]

  // A fixed frame in front of the waiting camera.
  const ahead = lookout.aim.clone().sub(lookout.eye).normalize()
  const right = new Vector3().crossVectors(ahead, new Vector3(0, 1, 0)).normalize()
  const up = new Vector3().crossVectors(right, ahead)
  const spot = new Vector3(),
    both = new Vector3(0.75, 0.62, 0.5).normalize(),
    unit = 2 * reach * half
  const frameOf = (f) => {
    const aspect = kit.width / kit.height,
      aside = ease(1.84, 2.2, f.t)
    const wide = Math.min(1, aspect * 0.56),
      about = kit.phone ? Math.min(0.62, aspect * 0.54) : Math.min(0.86, aspect * 0.35)
    return {
      size: wide + (about - wide) * aside,
      x: kit.phone ? 0 : aspect * 0.203 * aside,
      y: 0.03 + ((kit.phone ? 0.31 : 0.2) - 0.03) * aside,
    }
  }
  function onArc(key, view) {
    const [x, y, d] = arc[key]
    spot
      .copy(lookout.eye)
      .addScaledVector(ahead, reach)
      .addScaledVector(right, (view.x + x * view.size) * unit)
      .addScaledVector(up, (view.y + y * view.size) * unit)
    return (d * view.size * unit) / 2
  }
  let shots,
    shape = ''
  function background(holder, stop, x, y, d) {
    const aspect = kit.width / kit.height,
      { eye, offset } = shots[stop],
      depth = 26,
      tall = 2 * depth * half
    holder.position.set(
      eye.x + (x + offset.x) * aspect * tall,
      eye.y + (y - offset.y) * tall,
      eye.z - depth,
    )
    return (d * tall) / 2
  }
  return {
    update(f) {
      library.update(f)
      const now = kit.width + 'x' + kit.height
      if (now !== shape) {
        shape = now
        shots = stops(kit.width / kit.height, kit.phone)
      }
      const view = frameOf(f),
        leaving = f.departure,
        // The others are gone before Earth crosses their path.
        gone = ease(2.56, 2.73, f.t),
        after = 1 - ease(8.74, 9.32, f.t)
      const near = (i) => orbitScale(f.orbit, i)
      worlds.forEach((w, i) => {
        const { holder, body, uniforms, group, bands, center, sun } = w
        let size
        if (leaving < 1) {
          const radius = onArc(i, view)
          if (i) {
            holder.position.copy(spot)
            size = radius * (1 - gone)
          } else {
            // Earth is the first project, so it travels from the arc to its own place.
            holder.position.copy(spot).lerp(center, leaving)
            size = radius + (1 - radius) * leaving
          }
          uniforms.sunlight.value
            .copy(both)
            .lerp(sun, i ? 0 : leaving)
            .normalize()
        } else {
          holder.position.copy(center)
          uniforms.sunlight.value.copy(sun)
          size = near(i) * after
        }
        uniforms.surfaceMap.value = library.get(maps[i][0])
        group.visible = size > 0.001 && !!uniforms.surfaceMap.value
        if (i === 0) {
          uniforms.cities.value = library.get('earth-night')
          uniforms.clouds.value = library.get('earth-clouds')
        }
        if (bands) bands.material.uniforms.bands.value = library.get('saturn-ring')
        if (!group.visible) return
        group.scale.setScalar(size)
        const lean = [
          (bands ? 0.34 : 0.18) + f.pointer.y * 0.08,
          0,
          bands ? -0.42 : i % 2 ? 0.2 : -0.2,
        ]
        if (leaving < 1) flatten(w, lookout.eye, ahead, lean, i ? 1 : 1 - leaving)
        else {
          holder.quaternion.identity()
          holder.scale.setScalar(1)
          group.rotation.set(...lean, 'ZXY')
        }
        body.rotation.y = [4.55, 1.2, 0.5, 0, -1.55][i] + f.time * 0.013 + f.pointer.x * 0.1
      })
      scenery.forEach((w, i) => {
        const { name, holder, group, body, uniforms } = w
        uniforms.surfaceMap.value = library.get(name)
        let size = 0,
          place
        if (leaving < 1) {
          size = onArc(name, view) * (1 - gone)
          holder.position.copy(spot)
        } else {
          place = far.find(([stop, planet]) => planet === name && near(stop) > 0)
          if (place && after > 0)
            size =
              background(holder, place[0], ...place.slice(2)) * near(place[0]) * ease(0, 0.12, f.orbit)
        }
        group.visible = size > 0.001 && !!uniforms.surfaceMap.value
        if (!group.visible) return
        group.scale.setScalar(size)
        const lean = [0.14, 0, [0.02, 0.3, -0.06, 1.35][i]]
        if (leaving < 1) flatten(w, lookout.eye, ahead, lean)
        else flatten(w, shots[place[0]].eye, forward, lean)
        body.rotation.y = [1, 2, 3.5, 0][i] + f.time * [0.01, 0.012, 0.03, 0.02][i]
      })
      const rise = near(4) * after
      earthrise.group.visible = rise > 0.001 && f.t > 6 && !!library.get('earth-day')
      if (earthrise.group.visible) {
        const { uniforms, group, body } = earthrise
        uniforms.surfaceMap.value = library.get('earth-day')
        uniforms.cities.value = library.get('earth-night')
        uniforms.clouds.value = library.get('earth-clouds')
        // On narrow screens the Moon fills the upper half. Keep Earth above the title.
        const radius = kit.phone
          ? background(earthrise.holder, 4, -0.36, -0.015, Math.min(0.12, (0.16 * kit.width) / kit.height))
          : background(earthrise.holder, 4, -0.33, 0.29, 0.12)
        group.scale.setScalar(radius * rise)
        flatten(earthrise, shots[4].eye, forward, [0.3, 0, -0.35])
        body.rotation.y = 3.4 + f.time * 0.02
      }
    },
    dispose() {
      library.dispose()
      for (const { holder, group, bands } of everything) {
        group.children.forEach((m) => m.material.dispose())
        bands?.geometry.dispose()
        holder.removeFromParent()
      }
      smooth.dispose()
      round.dispose()
    },
  }
}
