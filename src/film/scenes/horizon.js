import { Vector2, WebGLRenderTarget } from 'three'
import { quad } from '../screen'
import lens from '../shaders/horizon.glsl?raw'
import flood from '../shaders/light.glsl?raw'
import { ease } from '../director'
export function build(kit) {
  const { renderer, camera } = kit
  const universe = new WebGLRenderTarget(1, 1, { samples: 4 })
  const hole = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const rays = quad(lens, {
    universe: universe.texture,
    epoch: 0,
    visibility: 1,
    radius: 0.01,
    aspect: 1,
    angle: 0.14,
    center: new Vector2(),
    medium: 0,
    fall: 0,
  })
  const output = quad(flood, {
    image: hole.texture,
    flash: 0,
    aspect: 1,
    fall: 0,
    hold: 0,
    zoom: 1,
    focus: new Vector2(0.5, 0.5),
  })
  const u = rays.uniforms,
    o = output.uniforms
  let cached = false
  // Build the black hole program while the first scene is still, not in the middle of a scroll.
  let gone = false
  const warm = async () => {
    const before = renderer.getRenderTarget()
    renderer.setRenderTarget(hole)
    const ready = Promise.all([rays, output].map(({ mesh }) => renderer.compileAsync(mesh, camera)))
    renderer.setRenderTarget(before)
    await ready
    if (gone || hole.width > 1) return
    const now = renderer.getRenderTarget()
    renderer.setRenderTarget(hole)
    renderer.render(rays.mesh, camera)
    renderer.setRenderTarget(now)
  }
  setTimeout(() => gone || warm().catch(() => {}), 600)
  return {
    update(f, draw) {
      const { width, height, phone } = kit
      const aspect = width / height
      const approach = f.approach
      const medium = kit.quality !== 'High'
      const target = renderer.getRenderTarget()
      if (universe.samples !== kit.samples) {
        universe.dispose()
        universe.samples = kit.samples
      }
      const scale = f.t < 11.6 ? renderer.getPixelRatio() : kit.low ? 0.4 : medium ? 0.5 : 0.85
      // It appears after Skills. Any earlier, it bends the planets it passes in front of.
      u.visibility.value = ease(10.25, 10.65, f.t)
      const w = target?.width || Math.round(width * scale),
        h = target?.height || Math.round(height * scale)
      if (hole.width !== w || hole.height !== h) cached = false
      universe.setSize(w, h)
      hole.setSize(w, h)
      const reuse = kit.low && approach === 1 && !f.landing
      if (!reuse || !cached) {
        renderer.setRenderTarget(universe)
        draw()
      }
      u.epoch.value = f.time
      u.medium.value = Number(medium)
      u.aspect.value = o.aspect.value = aspect
      u.radius.value =
        0.008 +
        0.019 * f.heat +
        approach * (phone ? 0.132 : 0.176) +
        f.fall * f.fall * 1.25 * Math.max(aspect, 1)
      u.angle.value = 0.24 - 0.058 * approach - 0.142 * f.fall
      const transit = ease(2.42, 3.32, f.t) * (1 - ease(9.45, 11.5, f.t))
      u.center.value
        .set(
          0.62 + transit * (phone ? -0.49 : -0.13) + (phone ? -0.12 : 0.08) * approach,
          0.67 +
            0.13 * transit +
            0.105 * ease(8.8, 9.3, f.t) * (1 - ease(10.2, 10.7, f.t)) -
            (phone ? -0.036 : 0.17) * approach,
        )
        .lerp(new Vector2(0.5, 0.5), f.fall)
      // The near side of the disc is in front of the shadow. Move past it
      // before the hold, keeping the center of the ray-traced shadow fixed.
      o.focus.value.copy(u.center.value)
      o.zoom.value = 1 + 14 * f.plunge * f.plunge
      if (reuse) {
        u.center.value.set(phone ? 0.5 : 0.7, phone ? 0.706 : 0.5)
        u.angle.value = 0.182
        u.radius.value = 0.027 + (phone ? 0.132 : 0.176)
        o.focus.value.copy(u.center.value)
        // Slow hardware keeps one ray-traced frame and pushes through its shadow.
        o.zoom.value = 1 + f.fall * f.fall * 12 * Math.max(1, aspect)
      }
      const bypass = u.visibility.value === 0
      o.image.value = bypass ? universe.texture : hole.texture
      if (!bypass && !f.black && !f.landing && (!reuse || !cached)) {
        renderer.setRenderTarget(hole)
        renderer.render(rays.mesh, camera)
      }
      cached = reuse && !f.black
      renderer.setRenderTarget(target)
      o.fall.value = approach
      o.flash.value = f.flash
      o.hold.value = Number(f.black)
      renderer.render(output.mesh, camera)
    },
    dispose() {
      gone = true
      rays.dispose()
      output.dispose()
      universe.dispose()
      hole.dispose()
    },
  }
}
