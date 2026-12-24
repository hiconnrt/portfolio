import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { siGithub, siX, siInstagram } from 'simple-icons'
import { socials, resume } from './profile.js'

const shapes = {
  GitHub: siGithub.path,
  LinkedIn:
    'M20.450 20.450h-3.560v-5.570c0-1.330-.03-3.040-1.850-3.040-1.850 0-2.140 1.450-2.140 2.940v5.670H9.350V9h3.410v1.560h.05c.48-.9 1.640-1.850 3.370-1.850 3.600 0 4.270 2.370 4.270 5.460zM5.340 7.430a2.060 2.060 0 110-4.130 2.060 2.060 0 010 4.130zM7.120 20.450H3.560V9h3.560z',
  X: siX.path,
  Instagram: siInstagram.path,
}
const pdf = 'public' + resume
const entries = Object.entries(socials).filter(([, href]) => /^https:\/\/[^\s"<>]+\/.+/.test(href))
const live = new Map(entries)
const mark = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]}"/></svg>`
const icons = Object.keys(socials)
  .map((name) =>
    live.has(name)
      ? `<a class="social" href="${live.get(name)}" target="_blank" rel="noopener noreferrer me" aria-label="${name}, opens in a new tab">${mark(name)}<span>${name}</span></a>`
      : `<button type="button" class="social soon" aria-label="${name}, coming soon">${mark(name)}<span>${name} <small>Soon</small></span></button>`,
  )
  .join('')

// Render links at build time so the same controls work without JavaScript.
export function profile() {
  return {
    name: 'portfolio-profile',
    buildStart() {
      for (const name of readdirSync('public', { recursive: true })) {
        if (/\.pdf$/i.test(name) && '/' + name.replaceAll('\\', '/') !== resume)
          throw new Error('Only the approved résumé can be served from public/')
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const button = existsSync(pdf)
          ? `<a href="${resume}" class="btn" target="_blank" rel="noopener noreferrer" aria-label="Résumé, opens in a new tab">Résumé</a>`
          : ''
        return html
          .replaceAll('<!-- resume -->', button)
          .replaceAll('<!-- socials -->', icons ? `<div class="socials">${icons}</div>` : '')
          .replace('["%PROFILE_LINKS%"]', JSON.stringify(entries.map(([, href]) => href)))
      },
    },
    configureServer(server) {
      // Keep the blanket fs.deny in place, including for private PDFs with the same basename.
      server.middlewares.use((req, res, next) => {
        let path
        try {
          path = decodeURIComponent(req.url.split('?')[0])
        } catch {
          return next()
        }
        if (!/\.pdf$/i.test(path)) return next()
        if (path !== resume || !existsSync(pdf)) {
          res.statusCode = 404
          res.end()
          return
        }
        res.setHeader('Content-Type', 'application/pdf')
        res.end(readFileSync(pdf))
      })
    },
  }
}
