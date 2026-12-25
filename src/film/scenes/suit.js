import { Vector2, Vector3, Vector4, TextureLoader } from 'three'
import { quad, texture } from '../screen'
import visor from '../shaders/visor.glsl?raw'
import { glass, suit, face, ready, localTune } from '../../astronaut/layers'
import { hover } from '../../astronaut/hover'
import { $ } from '../../ui'
export async function build(kit, sky) {
  const config = await ready
  const untune = localTune ? (await import('../../astronaut/tune')).tune(config) : null
  const visorState = hover(kit)
  const mask = await new TextureLoader().loadAsync(suit.currentSrc.replace('suit', 'visor-mask'))
  const [body, shine, head] = await Promise.all(
    [suit, glass, face].map(async (img) => {
      const original = new Image()
      original.src = img.currentSrc
      await original.decode()
      return texture(original)
    }),
  )
  // The second photo only exists for the film. Without it the eyes simply stay open.
  let closed = head
  if (!config.standIn) {
    try {
      const image = new Image()
      image.src = '/astronaut/face-closed.webp'
      await image.decode()
      closed = texture(image)
    } catch {
      closed = head
    }
  }
  const screen = quad(visor, {
    suit: body,
    glass: shine,
    face: head,
    asleep: closed,
    awake: 1,
    lit: 0,
    mask,
    trail: visorState.texture,
    sky,
    open: 0,
    rest: 0,
    standIn: Number(!!config.standIn),
    dive: 0,
    through: 0,
    mouse: new Vector2(),
    size: new Vector2(),
    anchor: new Vector2(),
    offset: new Vector2(),
    fit: new Vector4(),
    grade: new Vector3(),
    hasFace: Number(face.naturalWidth > 1),
    ratio: face.naturalWidth / face.naturalHeight,
  })
  const u = screen.uniforms,
    word = $('.word'),
    field = $('.field')
  const curves = [...field.querySelectorAll('ellipse')].map((el) => [el, +el.getAttribute('ry')])
  let base, anchor, lastBend
  return {
    resize() {
      const rect = $('.portrait').getBoundingClientRect()
      base = new Vector2(rect.width / kit.width, rect.height / kit.height)
      anchor = new Vector2(
        (rect.left + (rect.width * 552) / 1080) / kit.width,
        1 - (rect.top + (rect.height * 302) / 720) / kit.height,
      )
    },
    update(f) {
      const z = visorState.update(f, u)
      const rest = f.landing ? 0 : f.cover
      const spread = kit.phone ? 0.045 * f.left : 0.12 * f.right + 0.32 * f.left
      const scale = f.landing
        ? 1 + 0.28 * (1 - f.settle) - (kit.phone && kit.room < 670 ? 0.19 * f.settle : 0)
        : 1 + z + spread + 0.65 * f.zoom + f.zoom ** 6 * Math.max(3, 5 / base.x)
      const c = config
      u.fit.value.set(c.x, c.y, c.scale, (c.rotation * Math.PI) / 180)
      u.grade.value.set(c.brightness, c.contrast, c.warmth)
      u.size.value.copy(base).multiplyScalar(scale)
      u.anchor.value
        .copy(anchor)
        .lerp(new Vector2(0.5, 0.5), f.landing ? 0 : f.zoom)
        .addScaledVector(f.pointer, 0.015 * rest)
      if (kit.phone) u.anchor.value.y += -0.15 * f.right + 0.135 * f.left
      else {
        u.anchor.value.x += 0.16 * f.right - 0.195 * f.left
        u.anchor.value.y += -0.03 * f.right - 0.06 * f.left
      }
      // Without the address bar the picture is taller, so the suit settles a little lower in it.
      if (kit.phone && !f.landing)
        u.anchor.value.y -= 0.85 * (1 - kit.room / kit.height) * (1 - f.cover) * (1 - f.zoom)
      u.mouse.value.copy(f.pointer)
      u.offset.value.copy(f.pointer)
      u.dive.value = f.landing ? 0 : f.glassBlend
      u.through.value = f.landing ? 0 : f.through
      if (f.landing && kit.phone)
        u.anchor.value.y +=
          ((kit.room < 670 ? 0.26 : kit.room < 780 ? 0.205 : 0.151) * kit.room) / kit.height
      word.style.opacity = f.landing ? 1 : rest
      field.style.opacity = 0.18 * (f.landing ? 1 : rest)
      word.style.transform =
        'translate(' +
        -f.pointer.x * 10 +
        'px,' +
        f.pointer.y * 7 +
        'px) scale(' +
        (1 + (f.landing ? 0 : f.zoom) * 2) +
        ')'
      word.style.visibility = f.landing || f.t < 1.4 ? 'visible' : 'hidden'
      field.style.transform =
        'translate(' +
        f.pointer.x * 24 +
        'px,' +
        -f.pointer.y * 18 +
        'px) scale(' +
        (1 + (f.landing ? 0 : f.zoom) * 0.5) +
        ')'
      const bend = Math.round((f.pointer.y * 28 + f.pointer.x * 15) * rest * 4) / 4
      if (bend !== lastBend) {
        curves.forEach(([curve, radius], i) =>
          curve.setAttribute('ry', radius + (bend * (i + 1)) / 6),
        )
        lastBend = bend
      }
      kit.renderer.render(screen.mesh, kit.camera)
    },
    dispose() {
      untune?.()
      word.removeAttribute('style')
      field.removeAttribute('style')
      curves.forEach(([curve, radius]) => curve.setAttribute('ry', radius))
      visorState.dispose()
      for (const k of ['suit', 'face', 'asleep', 'glass', 'mask']) u[k].value.dispose()
      screen.dispose()
    },
  }
}
