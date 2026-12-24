import {
  Group,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  RingGeometry,
  Vector3,
  DoubleSide,
  BackSide,
  AdditiveBlending,
  TextureLoader,
  SRGBColorSpace,
} from 'three'
import { centers } from '../camera'
import { ease } from '../director'
import planet from '../shaders/planet.glsl?raw'

const maps = [
  ['earth-day', 'earth-night', 'earth-clouds'],
  ['mars'],
  ['neptune'],
  ['saturn', 'saturn-ring'],
  ['moon'],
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
    (level === 'preview'
      ? '-preview'
      : level === '2k' && ['earth-day', 'earth-night', 'mars', 'moon', 'saturn'].includes(name)
        ? '-2k'
        : '')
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
      if (!key.endsWith('-preview')) {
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
    tex.anisotropy = 16
    if (!key.startsWith('earth-clouds')) tex.colorSpace = SRGBColorSpace
    entry.texture = tex
    if (key.endsWith('-preview')) {
      entry.ready = true
      kit.invalidate()
    } else if (uploads.push([key, entry]) === 1) requestAnimationFrame(upload)
  }
  const begin = () => {
    if (disposed) return
    started = true
    wanted = new Set(maps.flat().map((n) => path(n, 'preview')))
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
      const first = f.t >= 2.65 && f.t < 9.36 ? f.project : -1
      const level = kit.compact || kit.smallMaps ? '2k' : 'full'
      const state = first + level
      if (state === previous) return
      previous = state
      wanted = new Set(maps.flat().map((n) => path(n, 'preview')))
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
      const full = cache.get(path(name, kit.compact || kit.smallMaps ? '2k' : 'full'))
      return full?.ready ? full.texture : cache.get(path(name, 'preview'))?.texture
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
export function build(kit) {
  const library = images(kit),
    globe = new SphereGeometry(1, 224, 144)
  const worlds = centers.map((center, i) => {
    const group = new Group()
    group.position.copy(center)
    const uniforms = {
      surfaceMap: { value: null },
      cities: { value: null },
      clouds: { value: null },
      kind: { value: i },
      sunlight: {
        value: new Vector3(i % 2 ? -0.75 : 0.75, 0.62, i === 4 ? 0.26 : 0.42).normalize(),
      },
      air: { value: new Vector3(...colors[i]) },
      relief: { value: i === 1 ? 0.005 : i === 4 ? 0.00145 : 0 },
    }
    const body = new Mesh(
      globe,
      new ShaderMaterial({ uniforms, vertexShader, fragmentShader: planet }),
    )
    group.add(body)
    if (i !== 4) {
      const air = new Mesh(
        globe,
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
    const bands = i === 3 ? ring(group) : null
    kit.scene.add(group)
    return { body, uniforms, group, bands }
  })
  return {
    update(f) {
      library.update(f)
      worlds.forEach(({ body, uniforms, group, bands }, i) => {
        const small = 1 - ease(2.47, 2.96, f.t)
        const near = 1 - ease(0.38, 0.72, Math.abs(f.orbit - i - 0.5))
        const size = Math.max(near, small) * (1 - ease(8.74, 9.32, f.t))
        uniforms.surfaceMap.value = library.get(maps[i][0])
        group.visible = size > 0.001 && !!uniforms.surfaceMap.value
        if (i === 0) {
          uniforms.cities.value = library.get('earth-night')
          uniforms.clouds.value = library.get('earth-clouds')
        }
        if (bands) bands.material.uniforms.bands.value = library.get('saturn-ring')
        if (!group.visible) return
        group.scale.setScalar(size)
        group.rotation.set(
          (bands ? 0.34 : 0.18) + f.pointer.y * 0.08,
          0,
          bands ? -0.42 : i % 2 ? 0.2 : -0.2,
          'ZXY',
        )
        body.rotation.y = [4.55, 1.2, 0.5, 0, -1.55][i] + f.time * 0.013 + f.pointer.x * 0.1
      })
    },
    dispose() {
      library.dispose()
      globe.dispose()
      for (const { group, bands } of worlds) {
        group.children.forEach((m) => m.material.dispose())
        bands?.geometry.dispose()
        group.removeFromParent()
      }
    },
  }
}
