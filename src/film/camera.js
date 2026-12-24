import { Vector3, CatmullRomCurve3 } from 'three'
import { ease, clamp } from './director.js'

// Alternate the flight path as well as the framing. Off-axis projection
// keeps the large limbs circular, even on an ultrawide screen.
export const centers = [
  [0, 0, 0],
  [-5, 0.8, -8],
  [0.4, -0.5, -16],
  [-11.2, 0.65, -24],
  [0.2, 0, -32],
].map((p) => new Vector3(...p))
// Where the camera waits while the solar system fills the visor and the About scene.
export const lookout = { eye: new Vector3(-5.5, -0.6, 14.4), aim: new Vector3(-5, -1, 10) }
export function stops(aspect, phone) {
  const distance = (radius) => Math.hypot(1, 0.5 / Math.tan(Math.PI / 8) / radius)
  return centers.map((c, i) => {
    const side = i % 2 ? -1 : 1,
      saturn = i === 3,
      moon = i === 4
    const radius = phone
      ? Math.min(saturn ? 0.209 : 0.27, aspect * (saturn ? 0.45 : 0.58))
      : Math.min(
          moon ? 0.4 : saturn ? 0.423 : 0.535,
          aspect * (saturn ? 0.218 : moon ? 0.245 : 0.305),
        )
    const x = phone ? (saturn ? 0.045 : 0.11) : moon ? 0.237 : saturn ? 0.288 : 0.337
    const y = phone ? -0.25 : moon ? 0 : -0.087
    return {
      aim: c.clone(),
      eye: c.clone().add(new Vector3(0, 0, distance(radius))),
      offset: new Vector3(-side * x, -y, 0),
    }
  })
}
export function path(camera, aspect, phone) {
  const shots = stops(aspect, phone)
  shots.unshift({ ...lookout, offset: new Vector3() })
  shots.push(
    { eye: new Vector3(-7, 1, -10), aim: new Vector3(-7, 0, -32), offset: new Vector3() },
    { eye: new Vector3(-12, 2, -39), aim: new Vector3(-12, 1, -45), offset: new Vector3() },
    { eye: new Vector3(-11, 0, -62), aim: new Vector3(-11, 0, -66), offset: new Vector3() },
  )
  const curve = (key) =>
    new CatmullRomCurve3(
      shots.map((s) => s[key]),
      false,
      'catmullrom',
      0.26,
    )
  const route = curve('eye'),
    look = curve('aim'),
    pan = curve('offset'),
    aim = new Vector3(),
    shift = new Vector3()
  return (f) => {
    const u = clamp(f.part)
    let k = f.project + 0.5 + 0.5 * ease(0, 0.2, u) + 0.5 * ease(0.8, 1, u)
    if (f.orbit < 0) k = 0.5 * ease(2.6, 2.94, f.t)
    if (f.orbit > 4.8) k = 5 + ease(8.7, 9.55, f.t) + 2 * ease(9.55, 13.8, f.t)
    k = clamp(k / (shots.length - 1))
    route.getPoint(k, camera.position)
    look.getPoint(k, aim)
    pan.getPoint(k, shift)
    // In portrait the curved approach would otherwise carry Earth past the right edge.
    if (phone && f.orbit < 0.2) aim.lerp(centers[0], f.departure ** 2)
    camera.position.x += f.pointer.x * 0.042
    camera.position.y += f.pointer.y * 0.042
    if (f.opening) {
      camera.position.lerp(centers[f.project], f.opening)
      aim.lerp(centers[f.project], f.opening)
      shift.multiplyScalar(1 - f.opening)
    }
    camera.setViewOffset(aspect, 1, shift.x * aspect, shift.y, aspect, 1)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
  }
}
