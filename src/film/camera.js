import { Vector3, CatmullRomCurve3 } from 'three'
import { ease, clamp } from './director.js'
export const centers = [
  [0, 0, 0],
  [-5, 0.8, -8],
  [-10, -0.8, -16],
  [-15, 0.6, -24],
  [-20, 0, -32],
].map((p) => new Vector3(...p))
export function path(camera, aspect, phone) {
  const distance = phone ? Math.max(6.7, 3.55 / aspect) : 4.15
  const shift = phone
    ? new Vector3(0, -distance * 0.174, 0)
    : new Vector3(-aspect * 0.175 * distance, -0.04, 0)
  const points = centers.map((c) => c.clone().add(shift))
  points.unshift(new Vector3(-5, -1, 10))
  points.push(new Vector3(-14, 0, -23), new Vector3(-12, 1, -40), new Vector3(-11, 0, -66))
  const look = new CatmullRomCurve3(points)
  const route = new CatmullRomCurve3(
    points.map((p, i) =>
      p
        .clone()
        .add(
          new Vector3(
            i === 0 ? -0.5 : 0,
            i === 0 ? 0.4 : 0,
            i === 5 ? distance * 1.1 : i === 6 ? 20 : distance,
          ),
        ),
    ),
  )
  const aim = new Vector3()
  camera.aspect = aspect
  camera.updateProjectionMatrix()
  return (f) => {
    const u = clamp(f.part)
    const stop = f.project + 1
    const offset =
      u < 0.5
        ? -0.5 + 0.49 * ease(0, 0.15, u) + 0.01 * u * 2
        : 0.01 * (u - 0.5) * 2 + 0.49 * ease(0.85, 1, u)
    let k = stop + offset
    if (f.orbit < 0) k = 0.5 * ease(2.48, 2.94, f.t)
    if (f.orbit > 4.8) k = 5.006 + 0.994 * ease(8.7, 9.7, f.t) + 2 * ease(9.7, 13.8, f.t)
    k = clamp(k / (points.length - 1))
    route.getPoint(k, camera.position)
    look.getPoint(k, aim)
    camera.position.x += f.pointer.x * 0.035
    camera.position.y += f.pointer.y * 0.035
    camera.position.lerp(centers[f.project], f.opening)
    if (f.opening) aim.lerp(centers[f.project], f.opening)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
  }
}
