import { build as skills } from './skills'
import { build as trajectory } from './trajectory'
import { build as landing } from './landing'
import '../../styles/stations.css'
import { WebGLRenderTarget } from 'three'
import { build as horizon } from './horizon'
import { build as suit } from './suit'
import { build as visor } from './visor'
import { build as orbit } from './orbit'
export async function build(kit) {
  const { renderer, camera, scene } = kit
  const reflection = new WebGLRenderTarget(512, 320, { samples: 4 }),
    narrow = kit.touch ? 320 : 460
  const hero = await suit(kit, reflection.texture)
  const sky = visor(kit),
    worlds = orbit(kit),
    gravity = horizon(kit)
  const stages = [skills(kit), trajectory(kit), landing(kit)]
  const space = () => renderer.render(scene, camera)
  return {
    resize() {
      if (reflection.samples !== kit.samples) {
        reflection.dispose()
        reflection.samples = kit.samples
      }
      hero.resize()
      stages.forEach((s) => s.resize?.())
    },
    update(f) {
      sky.update(f)
      worlds.update(f)
      stages.forEach((s) => s.update(f))
      const inside = f.t < 2.08 || f.t >= 14.55
      if (inside) {
        const w = Math.round(
          narrow +
            (kit.width * renderer.getPixelRatio() - narrow) *
              (f.landing ? 0 : Math.round(Math.max(f.zoom, f.dive) * 10) / 10),
        )
        const h = Math.round((kit.height * w) / kit.width)
        reflection.setSize(w, h)
        renderer.setRenderTarget(reflection)
      }
      renderer.setClearColor(0, 0)
      // Before the dive nothing bends the light, so the planets go straight into the glass.
      if (f.t < 2.08) space()
      else if (f.t < 14.55) gravity.update(f, space)
      else space()
      if (inside) {
        renderer.setRenderTarget(null)
        hero.update(f)
      }
    },
    dispose() {
      reflection.dispose()
      hero.dispose()
      sky.dispose()
      worlds.dispose()
      gravity.dispose()
      stages.forEach((s) => s.dispose())
    },
  }
}
