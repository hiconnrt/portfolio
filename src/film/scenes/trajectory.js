import { ease, clamp } from '../director'
export function build(kit) {
  const track = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  track.setAttribute('class', 'trajectory')
  track.setAttribute('aria-hidden', 'true')
  track.setAttribute('viewBox', '0 0 1000 700')
  track.setAttribute('preserveAspectRatio', 'none')
  track.innerHTML =
    '<path/><path pathLength="1"/><circle r="4"/><circle r="4"/><circle r="4"/><circle class="beacon" r="6"/>'
  kit.stage.append(track)
  const [base, stroke, ...markers] = track.children
  let length
  return {
    resize() {
      const route = kit.phone
        ? 'M -30 134 C 640 134 860 133 902 53 Q 928 5 1030 43'
        : 'M -40 604 C 304 604 497 608 529 375 S 644 36 1080 82'
      base.setAttribute('d', route)
      stroke.setAttribute('d', route)
      length = base.getTotalLength()
    },
    update(f) {
      track.style.visibility = f.t >= 10.15 && f.t <= 12.76 ? 'visible' : 'hidden'
      if (f.t < 10.15 || f.t > 12.76) return
      const t = clamp((f.flight + 0.35) / 3.7)
      track.style.opacity = Math.min(ease(10.15, 10.55, f.t), 1 - ease(12.45, 12.76, f.t))
      stroke.style.strokeDashoffset = 1 - t
      markers.forEach((dot, i) => {
        const at = base.getPointAtLength(length * (i === 3 ? t : (i + 0.85) / 3.7))
        dot.setAttribute('cx', at.x)
        dot.setAttribute('cy', at.y)
        dot.classList.toggle('active', i === f.station)
      })
    },
    dispose() {
      track.remove()
    },
  }
}
