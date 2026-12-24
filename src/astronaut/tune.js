import { fit } from './layers'
export function tune(config) {
  const panel = document.createElement('aside')
  panel.setAttribute('data-lenis-prevent', '')
  panel.className = 'tune'
  panel.innerHTML = '<strong>Helmet fitting</strong>'
  for (const [name, [min, max, step]] of Object.entries({
    x: [-0.8, 0.8, 0.005],
    y: [-0.8, 0.8, 0.005],
    scale: [0.4, 2, 0.01],
    rotation: [-45, 45, 0.1],
    brightness: [0.3, 2, 0.01],
    contrast: [0.3, 2, 0.01],
    warmth: [0, 0.7, 0.01],
  })) {
    const label = document.createElement('label')
    label.innerHTML =
      name +
      ' <output>' +
      config[name] +
      '</output><input type="range" step="' +
      step +
      '" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      config[name] +
      '">'
    label.querySelector('input').oninput = (e) => {
      config[name] = e.target.valueAsNumber
      label.querySelector('output').value = config[name]
      fit(config)
    }
    panel.append(label)
  }
  const copy = document.createElement('button')
  copy.textContent = 'Copy JSON'
  copy.onclick = async () => {
    await navigator.clipboard.writeText(JSON.stringify(config, null, 2))
    copy.textContent = 'Copied'
    setTimeout(() => (copy.textContent = 'Copy JSON'), 1600)
  }
  panel.append(copy)
  document.body.append(panel)
  return () => panel.remove()
}
