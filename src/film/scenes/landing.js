// Keep the header and footer out of the flash until the returning shot settles.
export function build() {
  const root = document.documentElement
  return {
    update(f) {
      root.classList.toggle('landed', f.landing)
      root.style.setProperty('--light', f.arrival)
    },
    dispose() {
      root.classList.remove('landed')
      root.style.removeProperty('--light')
    },
  }
}
